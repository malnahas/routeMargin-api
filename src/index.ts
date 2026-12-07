import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  routeMargin_db: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

app.use(
  '/api/*',
  cors({
    origin: [
      'http://localhost:5173',
      'https://5bfe4e02.routemargin.pages.dev',
      'https://d1f58657.routemargin.pages.dev',
      'https://3d75bf44.routemargin.pages.dev',
      'https://fc23ceb5.routemargin.pages.dev',
    ],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
  })
)

app.get('/api/loads', async (c) => {
  const { results } = await c.env.routeMargin_db.prepare(
    'SELECT * FROM loads ORDER BY id DESC'
  ).all()
  return c.json(results)
})

app.post('/api/loads', async (c) => {
  const body = await c.req.json()
  const route = String(body.route || '').trim()
  const totalMiles = Number(body.totalMiles)
  const grossPay = Number(body.grossPay)
  const fuelCost = Number(body.fuelCost)
  const dispatchFee = Number(body.dispatchFee)
  const netProfit = Number(body.netProfit)
  const payPerMile = Number(body.payPerMile)
  const statusIcon = String(body.statusIcon || '🟡')
  const savedAt = String(body.savedAt || new Date().toLocaleDateString())

  if (!route || totalMiles <= 0 || grossPay < 0) {
    return c.json({ error: 'Invalid load data' }, 400)
  }

  const inserted = await c.env.routeMargin_db.prepare(
    `INSERT INTO loads (route, total_miles, gross_pay, fuel_cost, dispatch_fee, net_profit, pay_per_mile, status_icon, saved_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
     RETURNING *`
  )
    .bind(
      route,
      totalMiles,
      grossPay,
      fuelCost,
      dispatchFee,
      netProfit,
      payPerMile,
      statusIcon,
      savedAt
    )
    .first()

  return c.json(inserted, 201)
})

app.delete('/api/loads/:id', async (c) => {
  const id = Number(c.req.param('id'))
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: 'Invalid ID' }, 400)
  }
  await c.env.routeMargin_db.prepare('DELETE FROM loads WHERE id = ?1').bind(id).run()
  return c.json({ deleted: true, id })
})

app.delete('/api/loads', async (c) => {
  await c.env.routeMargin_db.prepare('DELETE FROM loads').run()
  return c.json({ cleared: true })
})

app.get('/api/settings', async (c) => {
  const row = await c.env.routeMargin_db.prepare(
    'SELECT mpg, fuel_price, dispatch_fee FROM settings WHERE id = 1'
  ).first()
  return c.json(row || { mpg: 10.0, fuel_price: 4.25, dispatch_fee: 10.0 })
})

app.put('/api/settings', async (c) => {
  const body = await c.req.json()
  const mpg = Number(body.mpg)
  const fuelPrice = Number(body.fuelPrice)
  const dispatchFee = Number(body.dispatchFee)

  if (mpg <= 0 || fuelPrice < 0 || dispatchFee < 0 || dispatchFee > 100) {
    return c.json({ error: 'Invalid settings values' }, 400)
  }

  await c.env.routeMargin_db.prepare(
    `UPDATE settings SET mpg = ?1, fuel_price = ?2, dispatch_fee = ?3 WHERE id = 1`
  )
    .bind(mpg, fuelPrice, dispatchFee)
    .run()

  return c.json({ mpg, fuel_price: fuelPrice, dispatch_fee: dispatchFee })
})

export default app