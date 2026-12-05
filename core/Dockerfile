FROM python:3.13-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

RUN groupadd -r admin && useradd -r -g admin -d /app -s /sbin/nologin admin

COPY core/requirements.txt /app/requirements.txt

RUN pip install --upgrade pip && \
    pip install -r /app/requirements.txt

COPY --chown=admin:admin ./core /app

RUN mkdir -p /app/.gunicorn && chown -R admin:admin /app/.gunicorn
RUN chown -R admin:admin /app

RUN chown -R admin:admin /opt/venv

USER admin

EXPOSE 8000

CMD ["gunicorn", "core.wsgi:application", "--bind", "0.0.0.0:8000"]
