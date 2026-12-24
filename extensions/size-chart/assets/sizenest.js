(function () {
  const CM_PER_INCH = 2.54;

  // একটা লেখার ভেতরের সব সংখ্যা convert করে
  // "36" → "14.2",  "30-32" → "11.8-12.6"
  function convertText(text, from, to) {
    if (from === to) return text;

    return text.replace(/\d+(\.\d+)?/g, (match) => {
      const n = parseFloat(match);
      const result = from === "cm" ? n / CM_PER_INCH : n * CM_PER_INCH;
      return String(Math.round(result * 10) / 10); // এক দশমিক পর্যন্ত
    });
  }

  // পুরো page এ যেকোনো click শোনো
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".sizenest__unit-btn");
    if (!button) return; // আমাদের button না হলে কিছু করো না

    const dialog = button.closest(".sizenest__dialog");
    const baseUnit = dialog.dataset.baseUnit; // chart এর আসল unit
    const targetUnit = button.dataset.unit; // customer যেটা চাইছে

    // প্রতিটা cell: সবসময় আসল মান থেকে হিসাব
    dialog.querySelectorAll("td[data-original]").forEach((cell) => {
      cell.textContent = convertText(
        cell.dataset.original,
        baseUnit,
        targetUnit,
      );
    });

    // "All measurements in ..." লেখা বদলাও
    dialog.querySelector(".sizenest__unit-label").textContent = targetUnit;

    // কোন button active, সেটা বদলাও
    dialog.querySelectorAll(".sizenest__unit-btn").forEach((b) => {
      const isActive = b === button;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });
  });
})();
