import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { capturedPaymentMatches, storedOrderId, validPaymentIdentifiers } from '../_shared/commerce-validation.ts'

const respond = (status: number, value: object) => new Response(JSON.stringify(value), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
async function verifySignature(secret: string, payload: string, signature: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
  const bytes = new Uint8Array(signature.match(/.{2}/g)!.map(v => parseInt(v, 16)))
  return crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(payload))
}
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return respond(405, { error: 'Method not allowed' })
  try {
    const keyId = Deno.env.get('RAZORPAY_KEY_ID')
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET')
    if (!keyId || !keySecret) return respond(500, { error: 'Payment gateway is not configured' })
    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) return respond(401, { error: 'Not authenticated' })
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: { user }, error: authErr } = await admin.auth.getUser(authHeader.slice(7))
    if (authErr || !user) return respond(401, { error: 'Not authenticated' })
    const body = await req.json().catch(() => null)
    const { razorpay_order_id: orderId, razorpay_payment_id: gatewayPaymentId, razorpay_signature: signature, payment_id: paymentId } = body || {}
    if (typeof paymentId !== 'string' || !validPaymentIdentifiers(orderId, gatewayPaymentId, signature)) return respond(400, { error: 'Invalid payment details' })
    // Resolve the order from the authenticated student's server-created record, never from client data alone.
    const { data: record, error: recordError } = await admin.from('payments').select('*').eq('id', paymentId).eq('user_id', user.id).maybeSingle()
    if (recordError) throw recordError
    if (!record || (record.provider ?? record.payment_gateway) !== 'razorpay' || storedOrderId(record) !== orderId) return respond(404, { error: 'Payment record not found' })
    if (!await verifySignature(keySecret, orderId + '|' + gatewayPaymentId, signature)) return respond(400, { error: 'Payment verification failed' })
    if (record.status === 'completed') return record.transaction_id === gatewayPaymentId ? respond(200, { success: true, already: true }) : respond(409, { error: 'Payment record already processed' })
    if (record.status !== 'pending') return respond(409, { error: 'Payment is no longer pending' })
    const gatewayResponse = await fetch('https://api.razorpay.com/v1/payments/' + encodeURIComponent(gatewayPaymentId), {
      headers: { Authorization: 'Basic ' + btoa(keyId + ':' + keySecret) }
    })
    if (!gatewayResponse.ok) return respond(502, { error: 'Could not confirm gateway payment. Do not pay again; retry verification.' })
    const gateway = await gatewayResponse.json()
    if (!capturedPaymentMatches(gateway, record, orderId, gatewayPaymentId)) return respond(409, { error: 'Payment has not been confirmed for this order. Do not pay again; retry verification or contact support.' })
    const metadata = record.metadata && typeof record.metadata === 'object' && !Array.isArray(record.metadata) ? record.metadata : {}
    const { data: updated, error: updateError } = await admin.from('payments')
      .update({ status: 'completed', transaction_id: gatewayPaymentId, provider_payment_id: gatewayPaymentId, metadata: { ...metadata, razorpay_order_id: orderId, razorpay_payment_id: gatewayPaymentId } })
      .eq('id', paymentId).eq('user_id', user.id).eq('status', 'pending').eq('transaction_id', record.transaction_id).select('id, coupon_id').maybeSingle()
    if (updateError) throw updateError
    if (!updated) {
      const { data: latest } = await admin.from('payments').select('status, transaction_id').eq('id', paymentId).eq('user_id', user.id).maybeSingle()
      if (latest?.status === 'completed' && latest.transaction_id === gatewayPaymentId) return respond(200, { success: true, already: true })
      return respond(409, { error: 'Payment state changed. Retry verification.' })
    }
    if (updated.coupon_id) {
      const { data: c } = await admin.from('coupons').select('current_uses').eq('id', updated.coupon_id).maybeSingle()
      if (c) await admin.from('coupons').update({ current_uses: (c.current_uses || 0) + 1 }).eq('id', updated.coupon_id)
    }
    return respond(200, { success: true })
  } catch (e) {
    console.error('Payment verification failed', e)
    return respond(500, { error: 'Unable to verify payment. Do not pay again; contact support if money was debited.' })
  }
})
