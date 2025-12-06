document.addEventListener('DOMContentLoaded', () => {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const avatarInput = document.getElementById('avatar');
    const avatarImg = document.getElementById('avatar-img');
    const form = document.getElementById('profile-form');
    const messageDiv = document.getElementById('message');
  
 
    fetch('/api/profile')
      .then(res => res.json())
      .then(profile => {
        nameInput.value = profile.name;
        emailInput.value = profile.email;
        avatarImg.src = profile.avatar === 'default.jpg'
          ? '/uploads/default.jpg'
          : `/uploads/${profile.avatar}?t=${new Date().getTime()}`; // кэш-бастер
      })
      .catch(err => {
        showMessage('Не удалось загрузить профиль', 'error');
        console.error(err);
      });
  
  
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
  
      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
  
      if (!name || !email) {
        return showMessage('Заполните все поля', 'error');
      }
  
      try {
        const res = await fetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email })
        });
  
        if (res.ok) {
          showMessage('Профиль сохранён!', 'success');
        } else {
          const err = await res.json();
          showMessage(err.error || 'Ошибка сохранения', 'error');
        }
      } catch (err) {
        showMessage('Ошибка сети', 'error');
        console.error(err);
      }
    });
  
  
    avatarInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
  
      const formData = new FormData();
      formData.append('avatar', file);
  
      try {
        const res = await fetch('/api/profile/avatar', {
          method: 'POST',
          body: formData
        });
  
        if (res.ok) {
          const data = await res.json();
         
          avatarImg.src = `/uploads/${data.avatar}?t=${new Date().getTime()}`;
          showMessage('Аватар обновлён!', 'success');
        } else {
          const err = await res.json();
          showMessage(err.error || 'Ошибка загрузки аватара', 'error');
        }
      } catch (err) {
        showMessage('Ошибка сети при загрузке аватара', 'error');
        console.error(err);
      }
    });
  
    function showMessage(text, type) {
      messageDiv.textContent = text;
      messageDiv.className = `message ${type}`;
      setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = '';
      }, 5000);
    }
  });