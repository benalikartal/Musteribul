/**
 * Generates a high-quality Base64 PNG of a mobile phone mockup.
 * It draws a modern smartphone chassis, fetches a screenshot of the target URL via Microlink,
 * overlays it onto the phone screen, and places the business name at the top.
 */
export async function generatePhoneMockup(url: string, businessName: string): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      // 1. Fetch screenshot via Microlink API
      // We use a fallback if the URL is invalid or missing
      const targetUrl = url || "https://www.google.com/maps";
      const microlinkApiUrl = `https://api.microlink.io?url=${encodeURIComponent(targetUrl)}&screenshot=true&meta=false&viewport.width=400&viewport.height=800`;
      
      let screenshotUrl = "";
      try {
        const res = await fetch(microlinkApiUrl);
        const data = await res.json();
        if (data.status === "success" && data.data?.screenshot?.url) {
          screenshotUrl = data.data.screenshot.url;
        }
      } catch (err) {
        console.warn("Microlink fetch failed, using fallback placeholder", err);
      }

      // 2. Setup Canvas
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not get 2d context");

      // Dimensions for the final composite (PNG)
      canvas.width = 500;
      canvas.height = 900;

      // Ensure transparent background
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Coordinates & Dimensions for Phone
      const phoneW = 380;
      const phoneH = 780;
      const phoneX = (canvas.width - phoneW) / 2;
      const phoneY = (canvas.height - phoneH) / 2;
      const radius = 40;

      // Draw Phone Chassis Shadow
      ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
      ctx.shadowBlur = 30;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 15;

      // Draw Phone Chassis Base
      ctx.fillStyle = "#1e1e24"; // Sleek dark gray
      ctx.beginPath();
      ctx.roundRect(phoneX, phoneY, phoneW, phoneH, radius);
      ctx.fill();

      // Reset shadow for inner elements
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;

      // Draw Phone Screen Area
      const bezel = 12;
      const screenX = phoneX + bezel;
      const screenY = phoneY + bezel;
      const screenW = phoneW - (bezel * 2);
      const screenH = phoneH - (bezel * 2);
      const screenRadius = 30;

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(screenX, screenY, screenW, screenH, screenRadius);
      ctx.fill();

      // Draw Top Notch / Dynamic Island
      const notchW = 120;
      const notchH = 30;
      const notchX = phoneX + (phoneW - notchW) / 2;
      const notchY = screenY + 10;
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.roundRect(notchX, notchY, notchW, notchH, 15);
      ctx.fill();

      // Function to draw text & finalize
      const finalizeCanvas = (img?: HTMLImageElement) => {
        ctx.save();
        
        // Clip to screen bounds so image doesn't spill over rounded corners
        ctx.beginPath();
        ctx.roundRect(screenX, screenY, screenW, screenH, screenRadius);
        ctx.clip();

        // If we have an image, draw it filling the screen area below the header
        const headerH = 100;
        if (img) {
          // Object fit cover logic
          const imgAspect = img.width / img.height;
          const targetAspect = screenW / (screenH - headerH);
          let drawW = screenW;
          let drawH = screenH - headerH;
          let drawX = screenX;
          let drawY = screenY + headerH;

          if (imgAspect > targetAspect) {
            drawW = drawH * imgAspect;
            drawX = screenX - (drawW - screenW) / 2;
          } else {
            drawH = drawW / imgAspect;
            drawY = screenY + headerH - (drawH - (screenH - headerH)) / 2;
          }

          ctx.drawImage(img, drawX, drawY, drawW, drawH);
        } else {
          // Fallback map placeholder
          ctx.fillStyle = "#e5e7eb";
          ctx.fillRect(screenX, screenY + headerH, screenW, screenH - headerH);
          ctx.fillStyle = "#9ca3af";
          ctx.font = "bold 24px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Map Area", screenX + screenW/2, screenY + headerH + 200);
        }

        // Draw Header Area (White background at the top of the screen)
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(screenX, screenY, screenW, headerH);

        // Draw Business Name
        ctx.fillStyle = "#111827";
        ctx.font = "bold 22px 'Inter', sans-serif";
        ctx.textAlign = "center";
        
        // Wrap text if too long
        const maxWidth = screenW - 40;
        let fontSize = 22;
        while (ctx.measureText(businessName).width > maxWidth && fontSize > 14) {
          fontSize--;
          ctx.font = `bold ${fontSize}px 'Inter', sans-serif`;
        }
        ctx.fillText(businessName, screenX + screenW / 2, screenY + 75);

        ctx.restore();

        // Convert to Base64 PNG
        resolve(canvas.toDataURL("image/png"));
      };

      // Load image if we got a URL
      if (screenshotUrl) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => finalizeCanvas(img);
        img.onerror = () => {
          console.warn("Failed to load screenshot image into canvas");
          finalizeCanvas(); // Draw without image
        };
        img.src = screenshotUrl;
      } else {
        finalizeCanvas();
      }

    } catch (err) {
      reject(err);
    }
  });
}
