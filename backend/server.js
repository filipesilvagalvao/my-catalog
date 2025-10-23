import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// converte a URL do arquivo em caminho
const __filename = fileURLToPath(import.meta.url);
// pega o diretório do arquivo atual
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use("/uploads", express.static("uploads"));


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post("/produtos", upload.single("photo"), (req, res) => {
  const { name_product, price, description } = req.body;
  const photo = req.file ? `/uploads/${req.file.filename}` : "";
  const id =  Math.floor(Math.random() * 100) +  Math.floor(Math.random() * 10) + Date.now();

  // Lê o arquivo JSON existente ou cria um novo array se não existir

  let produtos = [];
  if (fs.existsSync("produtos.json")) {
    produtos = JSON.parse(fs.readFileSync("produtos.json", "utf-8"));
  }

  // Adiciona o novo produto
  produtos.push({ name_product, price, description, photo, id });

  // Salva de volta no JSON
  fs.writeFileSync("produtos.json", JSON.stringify(produtos, null, 2));
  res.send("Produto cadastrado com sucesso!");
});

app.get("/produtos", (req, res) => {
  const data = fs.readFileSync(path.join(__dirname, "produtos.json"), "utf-8");
  const produtos = JSON.parse(data);
  res.json(produtos);
});

app.listen(3000, (req, res) => {
  console.log("Servidor rodando na porta 3000");
});
