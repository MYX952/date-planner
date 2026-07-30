const express = require("express");
const path = require("path");
const fs = require("fs");
const app = express();

const PORT = process.env.PORT || 3000;
const DINGTALK_WEBHOOK = process.env.DINGTALK_WEBHOOK || "";
const DATA_FILE = path.join(__dirname, "data.json");

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    var raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/submit", function(req, res) {
  try {
    var data = req.body;
    if (!data || !data.startDate || !data.endDate || !data.activities || !data.foods) {
      return res.status(400).json({ error: "请填写完整信息" });
    }
    data.createdAt = new Date().toISOString();
    var all = readData();
    all.unshift(data);
    writeData(all);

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
      }).catch(function() {});
    }

    res.json({ ok: true, objectId: "local_" + Date.now() });
  } catch (e) {
    res.status(500).json({ error: "服务器错误" });
  }
});

app.get("/api/submissions", function(req, res) {
  res.json({ results: readData() });
});

app.delete("/api/submissions", function(req, res) {
  writeData([]);
  res.json({ ok: true });
});

app.listen(PORT, function() {
  console.log("Server running on port " + PORT);
});
