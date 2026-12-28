// ======================
// CONFIG – replace these
// ======================
const SUPABASE_URL = "https://vnbxovzlbftvvborkaoy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZuYnhvdnpsYmZ0dnZib3JrYW95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0MjE2MTQsImV4cCI6MjExMzk5NzYxNH0.vA2icxKmhLqmVMSdF8xPTmK00yg_ZFUDrA1lU5468lo";

// ======================

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const videoUrlInput = document.getElementById("video-url");
const sendBtn = document.getElementById("send-btn");
const clearBtn = document.getElementById("clear-btn");
const currentUrlEl = document.getElementById("current-url");
const messageEl = document.getElementById("message");
const statusEl = document.getElementById("connection-status");

function showMessage(text, type = "success") {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  setTimeout(() => {
    messageEl.textContent = "";
    messageEl.className = "message";
  }, 3000);
}

async function updateStatus() {
  try {
    const { data, error } = await supabase
      .from("active_media")
      .select("video_url")
      .eq("id", 1)
      .single();

    if (error) throw error;

    currentUrlEl.textContent = data.video_url || "None";
    statusEl.textContent = "Connected";
    statusEl.className = "status online";
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Offline";
    statusEl.className = "status offline";
  }
}

async function sendVideo() {
  const url = videoUrlInput.value.trim();
  if (!url) {
    showMessage("Please enter a video URL", "error");
    return;
  }

  // Basic validation – must look like a direct video file
  const isDirect =
    /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) ||
    url.includes("blob:") ||
    url.startsWith("https://");

  if (!isDirect) {
    showMessage("Please use a direct video link (MP4, WebM, etc.)", "error");
    return;
  }

  sendBtn.disabled = true;
  sendBtn.textContent = "Sending…";

  try {
    const { error } = await supabase
      .from("active_media")
      .update({
        video_url: url,
        media_type: "direct",
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) throw error;

    videoUrlInput.value = "";
    showMessage("Video sent successfully!");
    await updateStatus();
  } catch (err) {
    console.error(err);
    showMessage("Failed to send: " + err.message, "error");
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send Video";
  }
}

async function clearMedia() {
  try {
    const { error } = await supabase
      .from("active_media")
      .update({
        video_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) throw error;

    showMessage("Media cleared");
    await updateStatus();
  } catch (err) {
    console.error(err);
    showMessage("Failed to clear: " + err.message, "error");
  }
}

// Event listeners
sendBtn.addEventListener("click", sendVideo);
clearBtn.addEventListener("click", clearMedia);
videoUrlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendVideo();
});

// Initial load + light polling just to keep the status fresh
updateStatus();
setInterval(updateStatus, 10000);
