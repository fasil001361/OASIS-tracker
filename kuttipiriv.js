document.addEventListener('DOMContentLoaded', function () {

    // Configuration
    const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbyNENlBiv29aoe-R6MLxvayAaBXeNjXK2bnkIUMNgKm-aZcVC87Xe8_NgthYN4anPZi/exec";

    const bookInput = document.getElementById('bookNumber');
    const rangeSection = document.getElementById('rangeSection');
    const startInput = document.getElementById('startNumber');
    const uptoInput = document.getElementById('uptoNumber');
    const endInput = document.getElementById('endNumber');
    const confirmBtn = document.getElementById('confirmRangeBtn');

    const financeSection = document.getElementById('financeSection');
    const totalInput = document.getElementById('totalAmount');
    const onlineInput = document.getElementById('onlinePayment');
    const expensesInput = document.getElementById('expenses');
    const liquidDisplay = document.getElementById('liquidDisplay');
    const finalTotalDisplay = document.getElementById('finalTotalDisplay');

    const saveBtn = document.getElementById('saveExportBtn');

    let currentBook = null;

    // Show range section when book entered
    bookInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            currentBook = bookInput.value.trim();
            if (!currentBook) {
                alert("Enter Book Number");
                return;
            }
            rangeSection.classList.remove('hidden');
            loadBookData(currentBook);
        }
    });

    // =========================
    // LOAD BOOK DATA
    // =========================
    function loadBookData(book) {
        // Clear inputs for fresh state
        startInput.value = "";
        uptoInput.value = "";
        endInput.value = "";
        totalInput.value = "";
        onlineInput.value = "";
        expensesInput.value = "";

        // Reset read-only state
        startInput.readOnly = false;
        endInput.readOnly = false;

        const savedData = JSON.parse(localStorage.getItem("book_" + book));

        if (savedData) {
            // Existing book: Auto-calc start and lock end
            const nextStart = parseInt(savedData.lastUpto) + 1;

            if (nextStart > parseInt(savedData.endNumber)) {
                alert("✅ This Book is Completed!");
                // Optional: Disable inputs or show completed status
            }

            startInput.value = nextStart;
            endInput.value = savedData.endNumber;

            // Lock fields
            startInput.readOnly = true;
            endInput.readOnly = true;
        }
    }

    // Confirm range
    confirmBtn.addEventListener('click', function () {
        if (!startInput.value || !uptoInput.value || !endInput.value) {
            alert("Fill all range fields");
            return;
        }

        if (parseInt(uptoInput.value) > parseInt(endInput.value)) {
            alert("Upto cannot exceed Ending number");
            return;
        }

        financeSection.classList.remove('hidden');
    });

    // Calculate finance
    function calculate() {
        const total = parseFloat(totalInput.value) || 0;
        const online = parseFloat(onlineInput.value) || 0;
        const expenses = parseFloat(expensesInput.value) || 0;

        const liquid = total - online - expenses;
        const finalTotal = total - expenses;

        liquidDisplay.textContent = `Liquid = ₹${liquid.toFixed(2)}`;
        finalTotalDisplay.textContent = `Total: ₹${finalTotal.toFixed(2)}`;
    }

    totalInput.addEventListener('input', calculate);
    onlineInput.addEventListener('input', calculate);
    expensesInput.addEventListener('input', calculate);

    saveBtn.addEventListener('click', function () {
        if (!currentBook) {
            alert("Book number missing");
            return;
        }

        const startVal = parseInt(startInput.value);
        const uptoVal = parseInt(uptoInput.value);
        const endVal = parseInt(endInput.value);

        // Save book progress for next time
        localStorage.setItem("book_" + currentBook, JSON.stringify({
            lastUpto: uptoVal,
            endNumber: endVal
        }));

        // Here you would also save the transaction record to your main history if needed
        // but for now we just handle the book state as requested.

        // Prepare Transaction Data
        const total = parseFloat(totalInput.value) || 0;
        const online = parseFloat(onlineInput.value) || 0;
        const expenses = parseFloat(expensesInput.value) || 0;
        const liquid = total - online - expenses;
        const finalTotal = total - expenses;

        const transaction = {
            Date: new Date().toLocaleDateString(),
            BookNumber: currentBook,
            Start: startVal,
            Upto: uptoVal,
            End: endVal,
            TotalAmount: total,
            OnlinePayment: online,
            Expenses: expenses,
            LiquidAmount: liquid,
            FinalTotal: finalTotal
        };

        sendToGoogleSheet(transaction);
    });

    // =========================
    // SEND TO GOOGLE SHEET
    // =========================
    function sendToGoogleSheet(data) {

        // Use 'no-cors' if you just want to send data and don't care about response (not recommended if you want confirmation)
        // But for standard setup, ensure Deployment is 'Anyone'

        fetch(WEB_APP_URL, {
            method: "POST",
            mode: "no-cors",   // ⭐ IMPORTANT
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        })
            .then(() => {
                alert("✅ Data Saved Successfully!");
                location.reload();
            })
            .catch(error => {
                alert("Error sending data");
                console.error(error);
            });

    }

});
