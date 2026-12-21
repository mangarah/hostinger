FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY backend ./backend
RUN CGO_ENABLED=0 go build -o /out/server ./backend

FROM alpine:3.21
RUN adduser -D -u 10001 app
WORKDIR /app
COPY --from=build /out/server ./server
RUN mkdir -p /data && chown app /data
USER app
ENV PORT=8090 STORE_PATH=/data/store.json
EXPOSE 8090
CMD ["./server"]
