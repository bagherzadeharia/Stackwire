{% extends "mail_templated/base.tpl" %}

{% block subject %}
The latest from Stackwire
{% endblock %}

{% block html %}
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>The latest from Stackwire</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #18181b; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f4f5; padding: 36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden;">
          <tr>
            <td style="height: 4px; background-color: #006bdf; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding: 28px 32px 16px; border-bottom: 1px solid #f4f4f5;">
              <a href="{{ site_url }}" style="text-decoration: none;">
                <span style="display: inline-block; font-family: 'Space Grotesk', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #09090b;">
                  stack<span style="color: #006bdf;">wire</span>
                </span>
              </a>
              <p style="margin: 8px 0 0; font-size: 12px; color: #71717a;">
                Engineering-first technical dispatch
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 28px 32px 12px;">
              <p style="margin: 0 0 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #006bdf;">
                The Stackwire newsletter
              </p>
              <h1 style="margin: 0 0 12px; font-size: 24px; font-weight: 700; line-height: 1.3; letter-spacing: -0.02em; color: #09090b;">
                The latest engineering reads
              </h1>
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #52525b;">
                Here are the latest articles from Stackwire, covering the systems, tools, and ideas shaping modern engineering.
              </p>
            </td>
          </tr>

          {% for post in posts %}
          <tr>
            <td style="padding: 16px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border: 1px solid #e4e4e7; border-radius: 10px;">
                <tr>
                  <td style="padding: 20px 22px;">
                    <p style="margin: 0 0 8px; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #71717a;">
                      Article {{ forloop.counter }}
                    </p>
                    <h2 style="margin: 0 0 10px; font-size: 18px; font-weight: 700; line-height: 1.4; color: #18181b;">
                      <a href="{{ post.get_full_url }}" style="color: #18181b; text-decoration: none;">{{ post.title }}</a>
                    </h2>
                    <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #52525b;">
                      {{ post.get_post_snippet }}
                    </p>
                    <a href="{{ post.get_full_url }}" style="font-size: 14px; font-weight: 600; color: #006bdf; text-decoration: none;">
                      Read article &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          {% endfor %}

          <tr>
            <td style="padding: 20px 32px 28px;">
              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #71717a;">
                You’re receiving this email because you subscribed to the Stackwire newsletter. Thanks for reading and supporting thoughtful engineering.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 32px; background-color: #fafafa; border-top: 1px solid #e4e4e7;">
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #71717a;">
                Stackwire Engineering Review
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