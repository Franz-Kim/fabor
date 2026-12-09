/* false hides only the featured card on the homepage; all News pages remain. */
window.FABOR_NEWS = { featuredEnabled: true };
document.documentElement.dataset.faborFeaturedNews = window.FABOR_NEWS.featuredEnabled ? 'on' : 'off';
