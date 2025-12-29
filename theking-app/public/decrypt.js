async function decryptAES() {
  const cipher = document.getElementById("cipher").value;

  const res = await fetch("/aes/decrypt", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cipher })
  });

  const data = await res.json();

  if (!data.success) {
    alert(data.msg || "Decrypt gagal");
    return;
  }

  document.getElementById("plain").value = data.plaintext;
}
