FROM oven/bun:1

WORKDIR /app

# Install Python and FFmpeg
RUN apt-get update && apt-get install -y python3 python3-pip ffmpeg && rm -rf /var/lib/apt/lists/*
# Install yt-dlp
RUN python3 -m pip install --break-system-packages -U yt-dlp

# Install dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy project
COPY . .

# Build Next.js
RUN bun run build

ENV NODE_ENV=production
ENV YTDLP_PATH=yt-dlp
ENV FFMPEG_PATH=/usr/bin

EXPOSE 10000

CMD ["bun", "run", "start", "--", "-H", "0.0.0.0", "-p", "10000"]