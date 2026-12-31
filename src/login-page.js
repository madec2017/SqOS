const usernameInput = document.getElementById('username');
const loginButton = document.getElementById('login');
const osInterface = document.querySelector('[os-interface]');
const loginPanel = document.querySelector('[login]');

function enterDesktop() {
    const username = usernameInput.value.trim();
    if (!username) {
        usernameInput.setCustomValidity('Please enter a username.');
        usernameInput.reportValidity();
        usernameInput.focus();
        return;
    }
    usernameInput.setCustomValidity('');
    commands.changename(username);
    loginPanel.classList.add('hidden');
    osInterface.classList.remove('hidden');
    loginPanel.style.display = 'none';
}

loginButton?.addEventListener('click', enterDesktop);
usernameInput?.addEventListener('input', () => usernameInput.setCustomValidity(''));
usernameInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') enterDesktop();
});
