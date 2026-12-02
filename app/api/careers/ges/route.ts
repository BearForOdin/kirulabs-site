import { NextResponse } from 'next/server'

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024 // 4 MB (safe for Vercel serverless limit)
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx']

interface GesApplicationData {
  fullName: string
  email: string
  phone: string
  qualification: string
  level: string
  subject: string
  experience: string
  region: string
  ntcNumber?: string
  notes?: string
  cvFileName: string
  cvFileSizeLabel: string
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function buildGesEmailHtml(
  data: GesApplicationData,
  isTeamCopy: boolean
): string {
  const year = new Date().getFullYear()
  const badgeText = isTeamCopy ? 'NEW GES APPLICATION' : 'APPLICATION RECEIVED'
  const introText = isTeamCopy
    ? `A new candidate has applied for the <strong>GES Teacher Recruitment</strong> program through Kiru Core. Their CV (<strong>${escapeHtml(data.cvFileName)}</strong>) is attached to this email.`
    : `Thank you for applying for the <strong>GES Teacher Recruitment</strong> program through <strong>KiruLabs (Kiru Core)</strong>. We have received your details and CV, and our recruitment team will contact you soon.`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KiruLabs — GES Teacher Recruitment</title>
</head>
<body style="margin:0;padding:0;background-color:#fafafa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#09090b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fafafa;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#09090b 0%,#9333ea 50%,#09090b 100%);"></td>
          </tr>
          <tr>
            <td style="padding:28px 32px 18px 32px;border-bottom:1px solid #f4f4f5;">
              <div style="font-size:12px;font-weight:300;letter-spacing:0.35em;color:#09090b;text-transform:uppercase;">
                K I R U L A B S
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;padding:4px 12px;border-radius:9999px;background-color:#09090b;color:#ffffff;font-size:10px;font-family:monospace;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:16px;">
                ${badgeText}
              </div>

              <h1 style="margin:0 0 12px 0;font-size:24px;font-weight:700;letter-spacing:-0.03em;color:#09090b;line-height:1.25;">
                GES Teacher Recruitment
              </h1>

              ${
                !isTeamCopy
                  ? `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#3f3f46;">Hi <strong>${escapeHtml(data.fullName)}</strong>,</p>`
                  : ''
              }

              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#52525b;">
                ${introText}
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e4e4e7;border-radius:12px;background-color:#fafafa;margin-bottom:24px;">
                <tr>
                  <td style="padding:14px 20px;border-bottom:1px solid #e4e4e7;">
                    <div style="font-size:11px;font-family:monospace;text-transform:uppercase;letter-spacing:0.08em;color:#71717a;">
                      Applicant Summary
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;font-size:13px;line-height:1.85;color:#18181b;">
                    <div><strong style="color:#71717a;">Full Name:</strong> ${escapeHtml(data.fullName)}</div>
                    <div><strong style="color:#71717a;">Email:</strong> ${escapeHtml(data.email)}</div>
                    <div><strong style="color:#71717a;">Phone:</strong> ${escapeHtml(data.phone)}</div>
                    <div><strong style="color:#71717a;">Qualification:</strong> ${escapeHtml(data.qualification)}</div>
                    <div><strong style="color:#71717a;">Teaching Level:</strong> <span style="color:#9333ea;font-weight:600;">${escapeHtml(data.level)}</span></div>
                    <div><strong style="color:#71717a;">Subject Area:</strong> ${escapeHtml(data.subject)}</div>
                    <div><strong style="color:#71717a;">Experience:</strong> ${escapeHtml(data.experience)}</div>
                    <div><strong style="color:#71717a;">Preferred Region:</strong> ${escapeHtml(data.region)}</div>
                    ${
                      data.ntcNumber
                        ? `<div><strong style="color:#71717a;">NTC License / NSS:</strong> ${escapeHtml(data.ntcNumber)}</div>`
                        : ''
                    }
                    <div><strong style="color:#71717a;">CV Uploaded:</strong> ${escapeHtml(data.cvFileName)} (${escapeHtml(data.cvFileSizeLabel)})</div>
                    ${
                      data.notes
                        ? `<div style="margin-top:8px;padding-top:8px;border-top:1px solid #e4e4e7;"><strong style="color:#71717a;">Notes:</strong><br/>${escapeHtml(data.notes)}</div>`
                        : ''
                    }
                  </td>
                </tr>
              </table>

              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-radius:9999px;background-color:#09090b;">
                    <a href="https://www.kirulabs.com/company/careers" target="_blank" style="display:inline-block;padding:11px 22px;font-size:13px;font-weight:600;color:#ffffff;text-decoration:none;">
                      KiruLabs Careers &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 32px;background-color:#fafafa;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a;">
              <div style="margin-bottom:8px;">
                <a href="https://www.kirulabs.com" style="color:#09090b;text-decoration:none;font-weight:500;margin-right:16px;">Website</a>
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

export async function POST(req: Request) {
  try {
    const formData = await req.formData()

    const fullName = String(formData.get('fullName') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const phone = String(formData.get('phone') || '').trim()
    const qualification = String(formData.get('qualification') || '').trim()
    const level = String(formData.get('level') || '').trim()
    const subject = String(formData.get('subject') || '').trim()
    const experience = String(formData.get('experience') || '').trim()
    const region = String(formData.get('region') || '').trim()
    const ntcNumber = String(formData.get('ntcNumber') || '').trim()
    const notes = String(formData.get('notes') || '').trim()
    const cvEntry = formData.get('cv')

    if (
      !fullName ||
      !email ||
      !phone ||
      !qualification ||
      !level ||
      !subject ||
      !experience ||
      !region
    ) {
      return NextResponse.json(
        { ok: false, error: 'Please complete all required fields.' },
        { status: 400 }
      )
    }

    if (!(cvEntry instanceof File) || cvEntry.size === 0) {
      return NextResponse.json(
        { ok: false, error: 'Please upload your CV (PDF, DOC, or DOCX).' },
        { status: 400 }
      )
    }

    if (cvEntry.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'CV file must be 4 MB or smaller.' },
        { status: 400 }
      )
    }

    const lowerName = cvEntry.name.toLowerCase()
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) =>
      lowerName.endsWith(ext)
    )
    if (!hasAllowedExt) {
      return NextResponse.json(
        { ok: false, error: 'CV must be a PDF, DOC, or DOCX file.' },
        { status: 400 }
      )
    }

    const resendApiKey = process.env.RESEND_API_KEY
    const resendFrom =
      process.env.RESEND_FROM_EMAIL || 'KiruLabs <hello@siesie.app>'

    if (!resendApiKey) {
      return NextResponse.json(
        { ok: false, error: 'Email service is not configured.' },
        { status: 500 }
      )
    }

    const arrayBuffer = await cvEntry.arrayBuffer()
    const cvBase64 = Buffer.from(arrayBuffer).toString('base64')
    const safeFileName = cvEntry.name.replace(/[^\w.\-() ]+/g, '_')

    const payload: GesApplicationData = {
      fullName,
      email,
      phone,
      qualification,
      level,
      subject,
      experience,
      region,
      ntcNumber: ntcNumber || undefined,
      notes: notes || undefined,
      cvFileName: safeFileName,
      cvFileSizeLabel: formatBytes(cvEntry.size),
    }

    // 1. Send application + CV attachment to KiruLabs recruitment inbox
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
        subject: `[GES Teacher Application] ${fullName} — ${subject} (${level})`,
        html: buildGesEmailHtml(payload, true),
        attachments: [
          {
            filename: safeFileName,
            content: cvBase64,
          },
        ],
      }),
    })

    if (!teamRes.ok) {
      const errText = await teamRes.text().catch(() => '')
      console.error('Resend team email failed:', teamRes.status, errText)
      return NextResponse.json(
        { ok: false, error: 'Could not submit application. Please try again.' },
        { status: 502 }
      )
    }

    // 2. Send automated confirmation email to the applicant
    let applicantNotified = false
    try {
      const applicantRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [email],
          reply_to: 'kirulabsofficial@gmail.com',
          subject: 'Application Received — GES Teacher Recruitment (KiruLabs)',
          html: buildGesEmailHtml(payload, false),
        }),
      })
      applicantNotified = applicantRes.ok
    } catch {
      applicantNotified = false
    }

    return NextResponse.json({
      ok: true,
      teamNotified: true,
      applicantNotified,
    })
  } catch (error) {
    console.error('GES application error:', error)
    return NextResponse.json(
      { ok: false, error: 'Failed to submit application. Please try again.' },
      { status: 500 }
    )
  }
}
