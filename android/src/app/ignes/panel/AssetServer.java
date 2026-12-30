package app.ignes.panel;

import android.content.res.AssetManager;
import java.io.BufferedOutputStream;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Lightweight embedded loopback HTTP server serving APK assets/www/ on 127.0.0.1.
 * Avoids file:// CORS and canvas getImageData() tainting on all Android WebView versions (API 23-34).
 */
public class AssetServer {
    private final AssetManager assets;
    private final String rootPrefix;
    private ServerSocket serverSocket;
    private ExecutorService pool;
    private volatile boolean running = false;
    private int port = 0;

    public AssetServer(AssetManager assets, String rootPrefix) {
        this.assets = assets;
        this.rootPrefix = rootPrefix;
    }

    public int start() throws IOException {
        if (running) return port;
        serverSocket = new ServerSocket(0, 32, InetAddress.getByName("127.0.0.1"));
        port = serverSocket.getLocalPort();
        running = true;
        pool = Executors.newCachedThreadPool();

        pool.execute(() -> {
            while (running) {
                try {
                    Socket client = serverSocket.accept();
                    pool.execute(() -> handle(client));
                } catch (IOException ignored) {
                    if (!running) break;
                }
            }
        });
        return port;
    }

    public void stop() {
        running = false;
        try { if (serverSocket != null) serverSocket.close(); } catch (IOException ignored) {}
        if (pool != null) pool.shutdownNow();
    }

    private void handle(Socket socket) {
        try {
            socket.setSoTimeout(8000);
            BufferedReader reader = new BufferedReader(new InputStreamReader(socket.getInputStream(), "UTF-8"));
            String requestLine = reader.readLine();
            if (requestLine == null || requestLine.isEmpty()) return;

            // Drain request headers
            String line;
            while ((line = reader.readLine()) != null && !line.isEmpty()) {}

            String[] parts = requestLine.split(" ");
            if (parts.length < 2) return;
            String rawPath = parts[1];
            int qIdx = rawPath.indexOf('?');
            if (qIdx >= 0) rawPath = rawPath.substring(0, qIdx);
            rawPath = URLDecoder.decode(rawPath, "UTF-8");

            // Guard against traversal
            if (rawPath.contains("..")) {
                sendError(socket.getOutputStream(), 403, "Forbidden");
                return;
            }
            if (rawPath.equals("/") || rawPath.isEmpty()) rawPath = "/index.html";
            if (rawPath.startsWith("/")) rawPath = rawPath.substring(1);

            String assetPath = rootPrefix + "/" + rawPath;
            InputStream in = null;
            try {
                in = assets.open(assetPath);
            } catch (IOException e) {
                sendError(socket.getOutputStream(), 404, "Not Found");
                return;
            }

            try {
                byte[] buf = readAllBytes(in);
                String mime = guessMime(rawPath);
                OutputStream out = new BufferedOutputStream(socket.getOutputStream());
                String header = "HTTP/1.1 200 OK\r\n"
                    + "Content-Type: " + mime + "\r\n"
                    + "Content-Length: " + buf.length + "\r\n"
                    + "Cache-Control: public, max-age=3600\r\n"
                    + "Access-Control-Allow-Origin: *\r\n"
                    + "Connection: close\r\n\r\n";
                out.write(header.getBytes("UTF-8"));
                if (!parts[0].equalsIgnoreCase("HEAD")) {
                    out.write(buf);
                }
                out.flush();
            } finally {
                try { in.close(); } catch (IOException ignored) {}
            }
        } catch (Exception ignored) {
        } finally {
            try { socket.close(); } catch (IOException ignored) {}
        }
    }

    private void sendError(OutputStream raw, int code, String text) throws IOException {
        byte[] body = text.getBytes("UTF-8");
        String header = "HTTP/1.1 " + code + " " + text + "\r\n"
            + "Content-Type: text/plain\r\n"
            + "Content-Length: " + body.length + "\r\n"
            + "Connection: close\r\n\r\n";
        raw.write(header.getBytes("UTF-8"));
        raw.write(body);
        raw.flush();
    }

    private static byte[] readAllBytes(InputStream in) throws IOException {
        java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
        byte[] chunk = new byte[16384];
        int n;
        while ((n = in.read(chunk)) != -1) {
            bos.write(chunk, 0, n);
        }
        return bos.toByteArray();
    }

    private static String guessMime(String path) {
        String p = path.toLowerCase(Locale.US);
        if (p.endsWith(".html")) return "text/html; charset=utf-8";
        if (p.endsWith(".css"))  return "text/css; charset=utf-8";
        if (p.endsWith(".js"))   return "application/javascript; charset=utf-8";
        if (p.endsWith(".json")) return "application/json; charset=utf-8";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".png"))  return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".svg"))  return "image/svg+xml";
        if (p.endsWith(".ttf"))  return "font/ttf";
        if (p.endsWith(".mp3"))  return "audio/mpeg";
        return "application/octet-stream";
    }
}
