import app from "./rest-api";

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`server has started on port ${PORT}`);
});