// mini CLI de notas: guarda la nota en notes.txt y lista todas
const fs = require("fs");

const note = process.argv.slice(2).join(" ");
if (!note) {
  console.log("Usage: node index.js <note>");
  process.exit(1);
}
fs.appendFileSync("notes.txt", `${note}\n`);
console.log(fs.readFileSync("notes.txt", "utf8"));
