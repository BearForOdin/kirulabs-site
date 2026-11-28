import { NextResponse } from 'next/server'

interface ContactPayload {
  companyName: string
  contactPerson: string
  email: string
  phone: string
  service: string
  description?: string
}

/**
 * Generates an editorial monochrome + purple-accented HTML confirmation email
 * themed like the KiruLabs website.
 */
function buildKiruLabsConfirmationHtml(data: ContactPayload): string {
  const year = new Date().getFullYear()
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KiruLabs — We Received Your Inquiry</title>
</head>
<body style="margin:0;padding:0;background-color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#09090b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fafafa;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
          <!-- Purple Constellation Accent Top Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#09090b 0%,#9333ea 50%,#09090b 100%);"></td>
          </tr>

          <!-- Header -->
          <tr>
            <td style="padding:32px 32px 20px 32px;border-bottom:1px solid #f4f4f5;">
              <div style="font-size:12px;font-weight:300;letter-spacing:0.35em;color:#09090b;text-transform:uppercase;">
                K I R U L A B S
              </div>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;padding:4px 12px;border-radius:9999px;background-color:#09090b;color:#ffffff;font-size:10px;font-family:monospace;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:16px;">
                INQUIRY CONFIRMED
              </div>

              <h1 style="margin:0 0 12px 0;font-size:26px;font-weight:700;letter-spacing:-0.03em;color:#09090b;line-height:1.2;">
                Launch Faster. <span style="color:#71717a;">Operate Smarter.</span>
              </h1>

              <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#3f3f46;">
                Hi <strong>${escapeHtml(data.contactPerson)}</strong>,
              </p>

              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#52525b;">
                Thank you for contacting <strong>KiruLabs</strong>. We have received your inquiry regarding <strong>${escapeHtml(data.service)}</strong> for <strong>${escapeHtml(data.companyName)}</strong>. Our engineering team is reviewing your request and will contact you shortly.
              </p>

              <!-- Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e4e4e7;border-radius:12px;background-color:#fafafa;margin-bottom:24px;">
                <tr>
                  <td style="padding:16px 20px;border-bottom:1px solid #e4e4e7;">
                    <div style="font-size:11px;font-family:monospace;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;">
                      Submitted Request Summary
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;font-size:13px;line-height:1.8;color:#18181b;">
                    <div><strong style="color:#71717a;">Company:</strong> ${escapeHtml(data.companyName)}</div>
                    <div><strong style="color:#71717a;">Contact:</strong> ${escapeHtml(data.contactPerson)}</div>
                    <div><strong style="color:#71717a;">Email:</strong> ${escapeHtml(data.email)}</div>
                    <div><strong style="color:#71717a;">Phone:</strong> ${escapeHtml(data.phone)}</div>
                    <div><strong style="color:#71717a;">Solution:</strong> <span style="color:#9333ea;font-weight:600;">${escapeHtml(data.service)}</span></div>
                    ${
                      data.description
                        ? `<div style="margin-top:8px;padding-top:8px;border-top:1px solid #e4e4e7;"><strong style="color:#71717a;">Details:</strong><br/>${escapeHtml(data.description)}</div>`
                        : ''
                    }
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-radius:9999px;background-color:#09090b;">
                    <a href="https://kirulabs.vercel.app/ideas" target="_blank" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:600;color:#ffffff;text-decoration:none;">
                      Explore Our Live Projects &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px;background-color:#fafafa;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a;">
              <div style="margin-bottom:8px;">
                <a href="https://kirulabs.vercel.app" style="color:#09090b;text-decoration:none;font-weight:500;margin-right:16px;">Website</a>
                <a href="https://kirulabs.substack.com/" style="color:#09090b;text-decoration:none;font-weight:500;margin-right:16px;">Blog</a>
                <a href="https://www.instagram.com/kirulabsofficial" style="color:#09090b;text-decoration:none;font-weight:500;">@kirulabsofficial</a>
              </div>
              <div>
                &copy; ${year} Kirulabs (Dekiru Company Limited) &bull; Accra, Ghana
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ContactPayload
    const { companyName, contactPerson, email, phone, service, description } = body

    if (!companyName || !contactPerson || !email || !phone || !service) {
      return NextResponse.json(
        { ok: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const results: {
      formsubmit?: boolean
      resendReply?: boolean
      resendTeamCopy?: boolean
    } = {}

    // 1. Server-side backup relay to FormSubmit (kirulabsofficial@gmail.com)
    try {
      const formSubmitRes = await fetch(
        'https://formsubmit.co/ajax/kirulabsofficial@gmail.com',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: 'https://kirulabs.vercel.app',
            Referer: 'https://kirulabs.vercel.app/get-started',
          },
          body: JSON.stringify({
            _subject: `New KiruLabs Request: ${service} (${companyName})`,
            _template: 'table',
            _captcha: 'false',
            companyName,
            contactPerson,
            email,
            phone,
            service,
            description: description || 'N/A',
          }),
        }
      )
      results.formsubmit = formSubmitRes.ok
    } catch {
      results.formsubmit = false
    }

    // 2. Automated Themed Reply via Resend API
    const resendApiKey = process.env.RESEND_API_KEY
    const resendFrom =
      process.env.RESEND_FROM_EMAIL || 'KiruLabs <onboarding@resend.dev>'

    if (resendApiKey) {
      const html = buildKiruLabsConfirmationHtml(body)

      // Send automated confirmation reply to the user's email
      try {
        const replyRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [email],
            reply_to: 'kirulabsofficial@gmail.com',
            subject: `We received your inquiry — KiruLabs (${service})`,
            html,
          }),
        })
        results.resendReply = replyRes.ok
      } catch {
        results.resendReply = false
      }

      // Also send a themed notification copy to kirulabsofficial@gmail.com via Resend
      try {
        const teamRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: ['kirulabsofficial@gmail.com'],
            reply_to: email,
            subject: `[New KiruLabs Lead] ${companyName} — ${service}`,
            html,
          }),
        })
        results.resendTeamCopy = teamRes.ok
      } catch {
        results.resendTeamCopy = false
      }
    }

    return NextResponse.json({
      ok: true,
      ...results,
    })
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: 'Failed to process inquiry' },
      { status: 500 }
    )
  }
}
