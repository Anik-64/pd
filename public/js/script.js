document.addEventListener('DOMContentLoaded', () => {
    const periodForm = document.getElementById('periodForm');
    if (periodForm) {
        periodForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const editId = document.getElementById('editId')?.value;
            const dateTime = document.getElementById('dateTime')?.value;
            const note = document.getElementById('note')?.value;

            if (!dateTime) {
                alert('Please provide a valid date and time.');
                return;
            }

            try {
                const url = editId ? `/update-period/${editId}` : '/add-period';
                const method = editId ? 'PUT' : 'POST';
                const response = await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ dateTime, note })
                });

                if (response.ok) {
                const successMessage = document.getElementById('successMessage');
                const successText = document.getElementById('successText');
                if (successMessage && successText) {
                    successMessage.classList.remove('hidden');
                    successText.textContent = editId ? 
                        "Period updated successfully! You're doing great, love! 😘" : 
                        "Period added successfully! I'm here for you, always. 😘";
                    setTimeout(() => {
                        successMessage.classList.add('hidden');
                        window.location.reload();
                    }, 3000);
                }
                periodForm.reset();
                if (document.getElementById('editId')) {
                    document.getElementById('editId').value = '';
                }
                if (document.getElementById('submitButton')) {
                    document.getElementById('submitButton').textContent = 'Add Period';
                }
                } else {
                    alert(`Failed to ${editId ? 'update' : 'add'} period. Please try again.`);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred. Please try again.');
            }
        });
    }
});

function editPeriod(id, dateTime, note) {
    const editIdInput = document.getElementById('editId');
    const dateTimeInput = document.getElementById('dateTime');
    const noteInput = document.getElementById('note');
    const submitButton = document.getElementById('submitButton');

    if (editIdInput && dateTimeInput && noteInput && submitButton) {
        editIdInput.value = id;
        dateTimeInput.value = dateTime.slice(0, 16); // Format for datetime-local
        noteInput.value = note || '';
        submitButton.textContent = 'Update Period';
    } else {
        console.error('One or more form elements not found.');
        alert('Error: Form elements not found. Please try again.');
    }
}