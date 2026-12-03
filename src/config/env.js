const required = ['DB_HOST', 'DB_USER', 'DB_NAME']

const missing = required.filter((key) => !process.env[key])

if (missing.length) {
    console.error(`Faltan variables de entorno: ${missing.join(', ')}`)
    process.exit(1)
}
