if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('/sw.js').catch(()=>{ /* Private browsing can disable storage. */ });
}
