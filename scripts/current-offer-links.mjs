// Old articles can outlive a campaign. Keep their source and campaign IDs intact.
// Only update links promising a retired Kaldon signup offer, never other brands.
export default function currentOfferLinks() {
  return function visit(node) {
    if (node.type === 'link' && /^https:\/\/app\.kaldon\.io\/signup(?:[?#]|$)/.test(node.url)) {
      const label = node.children.map(child => child.value ?? '').join('');
      if (/free|trial|Kaldon Growth|\$\d/i.test(label)) {
        const url = new URL(node.url);
        url.pathname = '/pricing';
        url.searchParams.delete('coupon');
        node.url = url.href;
        node.children = [{ type: 'text', value: /^[a-z]/.test(label) ? 'check current Kaldon pricing' : 'Check current Kaldon pricing' }];
      }
    }
    node.children?.forEach(visit);
  };
}
