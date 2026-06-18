import https from "https";

https.get("https://api.openai.com", (res) => {
  console.log("Status:", res.statusCode);
}).on("error", (err) => {
  console.error(err);
});