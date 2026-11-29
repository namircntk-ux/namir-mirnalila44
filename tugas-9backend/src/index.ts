import { Hono } from 'hono'

type Barang = {
  id: number
  nama: string
  jumlah: number
}

const app = new Hono()

let inventaris: Barang[] = [
  { id: 1, nama: 'Komputer', jumlah: 20 },
  { id: 2, nama: 'Proyektor', jumlah: 3 },
  { id: 3, nama: 'Switch', jumlah: 5 },
  { id: 4, nama: 'Router', jumlah: 4 },
]

let nextId = 5

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

app.get('/', (c) =>
  c.html(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0f172a">
    <link rel="icon" href="data:,">
    <title>Inventaris Laboratorium | Hono API</title>
    <style>
      :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #172033; background: #f1f5f9; }
      * { box-sizing: border-box; }
      body { margin: 0; min-width: 320px; }
      header { padding: 38px 24px 70px; color: #fff; background: linear-gradient(120deg, #0f172a, #1e3a8a); }
      .wrap { width: min(1060px, 100%); margin: 0 auto; }
      .eyebrow { color: #a5f3fc; font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
      h1 { margin: 12px 0 8px; font-size: clamp(30px, 5vw, 46px); letter-spacing: -.04em; }
      header p { margin: 0; color: #cbd5e1; }
      main { margin: -38px auto 48px; padding: 0 24px; }
      .stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 20px; }
      .card { border: 1px solid #e2e8f0; border-radius: 16px; background: #fff; box-shadow: 0 8px 24px #0f172a0a; }
      .stat { padding: 20px 24px; }
      .stat span { color: #64748b; font-size: 13px; }
      .stat strong { display: block; margin-top: 5px; font-size: 30px; }
      .content { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(280px, .9fr); gap: 20px; }
      .panel { padding: 22px; }
      .panel-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
      h2 { margin: 0; font-size: 18px; }
      .muted { color: #64748b; font-size: 13px; }
      .table-wrap { overflow-x: auto; }
      table { width: 100%; border-collapse: collapse; text-align: left; }
      th, td { padding: 12px 10px; border-bottom: 1px solid #eef2f7; font-size: 14px; }
      th { color: #64748b; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; }
      td:first-child { color: #64748b; }
      .badge { display: inline-block; padding: 5px 9px; border-radius: 999px; color: #0369a1; background: #e0f2fe; font-size: 12px; font-weight: 700; }
      label { display: block; margin: 14px 0 6px; color: #475569; font-size: 13px; font-weight: 650; }
      input { width: 100%; padding: 11px 12px; border: 1px solid #cbd5e1; border-radius: 9px; font: inherit; }
      input:focus { outline: 3px solid #bae6fd; border-color: #0284c7; }
      button { width: 100%; margin-top: 16px; padding: 12px; border: 0; border-radius: 9px; color: #fff; background: #1d4ed8; font: inherit; font-weight: 700; cursor: pointer; }
      button:hover { background: #1e40af; }
      #feedback { min-height: 20px; margin: 12px 0 0; color: #047857; font-size: 13px; }
      #feedback.error { color: #b91c1c; }
      .routes { display: grid; gap: 10px; margin-top: 20px; }
      .route { padding: 10px 12px; border-radius: 9px; background: #f8fafc; font-family: ui-monospace, monospace; font-size: 12px; overflow-wrap: anywhere; }
      .method { margin-right: 8px; color: #047857; font-weight: 800; }
      @media (max-width: 760px) { .content { grid-template-columns: 1fr; } }
      @media (max-width: 460px) { header { padding: 30px 18px 60px; } main { padding: 0 16px; } .stats { gap: 10px; } .stat { padding: 16px; } .panel { padding: 18px; } }
    </style>
  </head>
  <body>
    <header>
      <div class="wrap">
        <div class="eyebrow">Pemrograman Web · Hono.js</div>
        <h1>Inventaris Laboratorium</h1>
        <p>Kelola dan pantau barang laboratorium melalui REST API.</p>
      </div>
    </header>
    <main class="wrap">
      <section class="stats" aria-label="Ringkasan inventaris">
        <div class="card stat"><span>Jenis barang</span><strong id="item-count">-</strong></div>
        <div class="card stat"><span>Total unit</span><strong id="unit-count">-</strong></div>
      </section>
      <div class="content">
        <section class="card panel">
          <div class="panel-head">
            <h2>Daftar barang</h2>
            <span class="badge">API aktif</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Nama barang</th><th>Jumlah</th></tr></thead>
              <tbody id="inventory-list"><tr><td colspan="3">Memuat data...</td></tr></tbody>
            </table>
          </div>
        </section>
        <aside class="card panel">
          <h2>Tambah barang</h2>
          <form id="create-form">
            <label for="nama">Nama barang</label>
            <input id="nama" name="nama" placeholder="Contoh: Laptop" required>
            <label for="jumlah">Jumlah unit</label>
            <input id="jumlah" name="jumlah" type="number" min="0" step="1" placeholder="Contoh: 8" required>
            <button type="submit">Simpan barang</button>
            <p id="feedback" role="status" aria-live="polite"></p>
          </form>
          <div class="routes" aria-label="Daftar endpoint">
            <div class="route"><span class="method">GET</span>/api/inventaris</div>
            <div class="route"><span class="method">GET</span>/api/inventaris/:id</div>
            <div class="route"><span class="method">POST</span>/api/inventaris</div>
          </div>
        </aside>
      </div>
    </main>
    <script>
      const list = document.querySelector('#inventory-list')
      const feedback = document.querySelector('#feedback')
      const createForm = document.querySelector('#create-form')

      async function loadInventory() {
        const response = await fetch('/api/inventaris')
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Gagal memuat inventaris')

        document.querySelector('#item-count').textContent = result.data.length
        document.querySelector('#unit-count').textContent =
          result.data.reduce((total, item) => total + item.jumlah, 0)
        list.replaceChildren(...result.data.map((item) => {
          const row = document.createElement('tr')
          for (const value of [item.id, item.nama, item.jumlah]) {
            const cell = document.createElement('td')
            cell.textContent = value
            row.append(cell)
          }
          return row
        }))
      }

      createForm.addEventListener('submit', async (event) => {
        event.preventDefault()
        feedback.classList.remove('error')
        feedback.textContent = ''

        const formData = new FormData(createForm)
        try {
          const response = await fetch('/api/inventaris', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nama: formData.get('nama'),
              jumlah: Number(formData.get('jumlah'))
            })
          })
          const result = await response.json()

          if (!response.ok) {
            feedback.classList.add('error')
            feedback.textContent = result.error || 'Gagal menyimpan barang'
            return
          }

          createForm.reset()
          feedback.textContent = 'Barang berhasil ditambahkan.'
          await loadInventory()
        } catch (error) {
          feedback.classList.add('error')
          feedback.textContent = error instanceof Error ? error.message : 'Terjadi kesalahan saat menyimpan barang'
        }
      })

      loadInventory().catch((error) => {
        feedback.classList.add('error')
        feedback.textContent = error.message
      })
    </script>
  </body>
</html>`)
)

app.get('/api/inventaris', (c) => {
  return c.json({ data: inventaris })
})

app.get('/api/inventaris/:id', (c) => {
  const id = Number(c.req.param('id'))
  const item = inventaris.find((barang) => barang.id === id)

  if (!item) {
    return c.json({ error: 'Barang tidak ditemukan' }, 404)
  }

  return c.json({ data: item })
})

app.post('/api/inventaris', async (c) => {
  let body: unknown

  try {
    body = await c.req.json<unknown>()
  } catch (error) {
    if (error instanceof SyntaxError) {
      return c.json({ error: 'Body harus berupa JSON valid' }, 400)
    }

    throw error
  }

  if (!isRecord(body)) {
    return c.json({ error: 'Body harus berupa objek JSON' }, 400)
  }

  const { nama, jumlah } = body
  if (
    typeof nama !== 'string' ||
    !nama.trim() ||
    typeof jumlah !== 'number' ||
    !Number.isInteger(jumlah) ||
    jumlah < 0
  ) {
    return c.json({ error: 'nama dan jumlah valid wajib diisi' }, 400)
  }

  const item: Barang = {
    id: nextId++,
    nama: nama.trim(),
    jumlah,
  }

  inventaris.push(item)
  return c.json({ data: item }, 201)
})

export default app
