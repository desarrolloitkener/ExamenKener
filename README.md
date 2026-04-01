# Open Exam (respuesta abierta)

Aplicación web sencilla para aplicar un examen de respuesta abierta:

- Pantalla de inicio para capturar nombre
- Pantalla de examen con temporizador de 20 minutos (persistente si intentan volver/recargar)
- Bloqueo de copiar/pegar en el examen
- Aviso del navegador al intentar recargar/cerrar durante el examen
- Guardado en Google Sheets al finalizar o al expirar el tiempo

## Ejecutar en local

1) Instala dependencias:

```bash
npm install
```

2) Crea tu `.env.local` (usa `.env.local.example` como base).

3) Ejecuta:

```bash
npm run dev
```

Abre `http://localhost:3000`.

### Windows + PowerShell (error con npm.ps1)

Si ves el error “`no se puede cargar ... npm.ps1 porque la ejecución de scripts está deshabilitada`”, usa cualquiera de estas opciones:

- **Opción A (recomendada, sin cambiar políticas)**:

```bash
npm.cmd run dev
```

- **Opción B (alternativa)**:

```bash
cmd /c npm run dev
```

- **Opción C (permanente, cambia políticas para tu usuario)**:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Luego vuelve a correr `npm run dev`.

## Variables de entorno

- `GOOGLE_SHEET_ID`: ID del spreadsheet.
- `GOOGLE_SHEET_TAB` (opcional): nombre de la pestaña (default `Respuestas`).
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: email del Service Account.
- `GOOGLE_PRIVATE_KEY`: private key del Service Account (con `\n`).

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
