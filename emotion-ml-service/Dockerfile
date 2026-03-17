# Base image
FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Install system dependencies
# Depending on the ML libraries used (like opencv, librosa), we may need
# system packages. Adding some common ones just in case:
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY . .

# Expose flask port
EXPOSE 8000

# Command to run the application (gunicorn is recommended in README)
CMD ["gunicorn", "app:app", "--bind", "0.0.0.0:8000", "--workers", "2"]
