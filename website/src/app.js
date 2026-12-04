// Enquiry forms open WhatsApp with the details filled in.
document.querySelectorAll('form.enquiry').forEach((f) => {
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const msg = `Hi My India Trips, I want to enquire.\nName: ${d.name}\nPhone: ${d.phone}\nTour: ${d.tour}\nTravel date: ${d.date || 'not decided'}\nPeople: ${d.people}\nPickup: ${d.pickup}`;
    (window.dataLayer = window.dataLayer || []).push({ event: 'enquiry_submit', tour: d.tour });
    const url = `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(msg)}`;
    if (!window.open(url, '_blank')) location.href = url;
  });
});
