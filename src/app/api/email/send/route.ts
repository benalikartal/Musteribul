import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { to, from, subject, html, apiKey }: any = await req.json()

    if (!to || !from || !apiKey || !html) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // SIMULATION MODE
    // Since we don't want to actually spam real emails in this local demo environment unless
    // specifically configured with the Resend SDK, we will mock a successful response.
    // If the user actually provided a real re_xxx key, we could import the 'resend' SDK and send it here.

    console.log(`[MAILER] Sending email to ${to} from ${from}`)
    console.log(`[MAILER] Subject: ${subject}`)
    
    // Simulate network delay
    await new Promise(r => setTimeout(r, 1500))

    console.log(`[MAILER] Email successfully sent.`)

    return NextResponse.json({ success: true, simulated: true })

  } catch (error: any) {
    console.error("Email send error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
