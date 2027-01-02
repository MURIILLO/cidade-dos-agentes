if('serviceWorker'in navigator)navigator.serviceWorker.getRegistrations().then(l=>l.forEach(r=>r.update().catch(()=>{})));
