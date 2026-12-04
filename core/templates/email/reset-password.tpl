{% extends "mail_templated/base.tpl" %}

{% block subject %}
Reset your Stackwire password
{% endblock %}

{% block html %}
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset your Stackwire password</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #18181b; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f4f5; padding: 36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden;">
          <tr>
            <td style="height: 4px; background-color: #006bdf; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding: 28px 32px 16px 32px; border-bottom: 1px solid #f4f4f5;">
              <a href="{{ site_url }}" style="text-decoration: none;">
                <span style="display: inline-block; font-family: 'Space Grotesk', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #09090b;">
                  stack<span style="color: #006bdf;">wire</span>
                </span>
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding: 28px 32px;">
              <h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; line-height: 1.3; letter-spacing: -0.02em; color: #09090b;">
                Reset your password
              </h1>

              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #52525b;">
                We received a request to reset your <strong style="color: #18181b; font-weight: 600;">Stackwire</strong> account password. Choose a new password using the button below.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 0 24px 0;">
                <tr>
                  <td align="center" bgcolor="#006bdf" style="border-radius: 8px; background-color: #006bdf;">
                    <a href="{{ site_url }}/reset-password/confirm/{{ token }}/"
                       style="display: inline-block; padding: 12px 24px; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; font-weight: 600; line-height: 1; color: #ffffff; text-decoration: none; border-radius: 8px; background-color: #006bdf;">
                      Reset password
                    </a>
                  </td>
                </tr>
              </table>

              <div style="padding: 14px 16px; background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px;">
                <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #054696;">
                  Button not working? Paste this link into your browser:
                </p>
                <p style="margin: 0; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; line-height: 1.5; color: #0055b8; word-break: break-all;">
                  {{ site_url }}/reset-password/confirm/{{ token }}/
                </p>
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 32px; background-color: #fafafa; border-top: 1px solid #e4e4e7;">
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #71717a;">
                If you didn't request a password reset, you can safely ignore this email. This link will expire with the reset token.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
{% endblock %}