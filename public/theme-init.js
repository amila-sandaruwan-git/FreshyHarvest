// File: public/theme-init.js
// Purpose: Project file: public/theme-init.js.
// What this code does: Project source file containing app logic.
(function () {
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
