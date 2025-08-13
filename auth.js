(function(){
  // Helpers
  function getUser(){ try { return JSON.parse(localStorage.getItem('user')||'{}'); } catch(e){ return {}; } }
  function setUser(u){ localStorage.setItem('user', JSON.stringify(u||{})); }
  function clearUser(){ localStorage.removeItem('user'); }

  // Normalize a link to Login if not logged in
  function enforceLoginLink(){
    var user = getUser();
    var links = Array.from(document.querySelectorAll('nav a, .nav-links a, a'));
    var loginLink = links.find(a => /login/i.test(a.textContent || '') || /login\.html$/i.test((a.getAttribute('href')||'')));
    var registerLink = links.find(a => /register/i.test(a.textContent || '') || /register\.html$/i.test((a.getAttribute('href')||'')));
    var profileLink  = links.find(a => /profile/i.test(a.textContent || '') || /profile\.html$/i.test((a.getAttribute('href')||'')));

    // Fix any "Demo User" back to Login if not logged in
    links.forEach(function(a){
      var txt = (a.textContent||'').trim();
      if (!user || !user.email) {
        if (/^demo\s*user$/i.test(txt)) {
          a.textContent = 'Login';
          a.setAttribute('href','login.html');
        }
      }
    });

    if (user && user.email) {
      // Logged in: convert Login -> Profile [name]
      if (loginLink) {
        var name = user.name && user.name.toLowerCase() !== 'demo user' ? user.name : 'Profile';
        loginLink.textContent = 'Profile';
        loginLink.setAttribute('href','profile.html');
      }
      // Hide Register when logged in
      if (registerLink) {
        if (registerLink.parentElement && registerLink.parentElement.tagName.toLowerCase()==='li') {
          registerLink.parentElement.remove();
        } else { registerLink.remove(); }
      }
      // Ensure Logout link exists
      var navUl = document.querySelector('nav ul, .nav-links, .navbar ul');
      if (navUl && !Array.from(navUl.querySelectorAll('a')).some(a => /logout/i.test(a.textContent||''))) {
        var li = document.createElement('li');
        var out = document.createElement('a');
        out.href = '#'; out.className = 'js-logout'; out.textContent = 'Logout';
        li.appendChild(out); navUl.appendChild(li);
      }
    } else {
      // Not logged in: make sure there's a visible Login link
      if (loginLink) {
        loginLink.textContent='Login'; loginLink.setAttribute('href','login.html');
        loginLink.setAttribute('href','login.html');
      }
    }
  }

  // Wire logout
  function setupLogout(){
    document.querySelectorAll('.js-logout').forEach(function(btn){
      btn.addEventListener('click', function(e){
        e.preventDefault();
        clearUser();
        // Simple toast/alert
        try { alert('Logged out'); } catch(e){}
        window.location.href = 'login.html';
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    enforceLoginLink();
    setupLogout();
  });

  // Expose minimal helpers (optional)
  window.__auth = { getUser, setUser, clearUser };
})();