const express = require("express");
const path = require("path");
const app = express();

const PORT = process.env.PORT || 3000;
const DINGTALK_WEBHOOK = process.env.DINGTALK_WEBHOOK || "";
const BOMB_APP_ID = "4a033f5aef80c315df2abdf7a55f4633";
const BOMB_REST_KEY = "549b6c14aa168f3d";
const BOMB_API = "https://api.bmobcloud.com/1";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/submit", async function(req, res) {
  try {
    var data = req.body;
    if (!data) return res.json({ ok: false });

    if (DINGTALK_WEBHOOK) {
      var acts = (data.activities || []).join(", ");
      var foods = (data.foods || []).join(", ");
      var msg = {
        msgtype: "markdown",
        markdown: {
          title: "新的约会计划提交",
          text: "## 新的约会计划\n\n"
            + "- **提交时间**: " + (data.startTime || "未知") + "\n"
            + "- **开始日期**: " + (data.startDate || "未知") + "\n"
            + "- **结束日期**: " + (data.endDate || "未知") + "\n"
            + "- **活动**: " + (acts || "无") + "\n"
            + "- **美食**: " + (foods || "无")
        }
      };
      fetch(DINGTALK_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(msg)
      }).catch(function(e) {});
    }

    res.json({ ok: true });
  } catch (e) {
    res.json({ ok: false });
  }
});

app.listen(PORT, function() {
  console.log("Server running on port " + PORT);
});
