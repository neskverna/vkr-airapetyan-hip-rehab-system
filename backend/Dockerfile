# Базовый образ: Python 3.12, slim-версия (меньше размер)
FROM python:3.12-slim

WORKDIR /app

# Сначала только зависимости — слой кэшируется, пока requirements.txt не меняется
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Затем код приложения
COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
