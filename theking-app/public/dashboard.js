async function loadTransactions() {
  const result = await fetch("/transaction/list").then((res) => res.json());

  const wrap = document.getElementById("transactionContainer");
  wrap.innerHTML = "";

  result.forEach((item) => {
    const div = document.createElement("div");
    div.classList.add("trx-card");

    div.innerHTML = `
      <h2>Transaksi #${item.id}</h2>

      <p><b>Encrypted:</b><br>
      <span class="cipher">${item.encrypted}</span></p>

      <p><b>Decrypted:</b><br>
      <span class="plain">${item.decrypted}</span></p>
    `;

    wrap.appendChild(div);
  });
}

loadTransactions();
