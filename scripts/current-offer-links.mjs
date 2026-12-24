// Old articles can outlive a campaign. Keep their source and campaign IDs intact.
// Article signup destinations may outlive the offer they described. Keep each
// campaign ID while sending readers to the current terms before account creation.
export default function currentOfferLinks() {
  return function visit(node) {
    if (node.type === 'link' && /^https:\/\/app\.kaldon\.io\/signup(?:[?#]|$)/.test(node.url)) {
      const label = node.children.map(child => child.value ?? '').join('');
      const url = new URL(node.url);
      url.pathname = '/pricing';
      url.searchParams.delete('coupon');
      node.url = url.href;
      if (/free|trial|Kaldon Growth|\$\d|sign\s*up|start/i.test(label)) {
        node.children = [{ type: 'text', value: 'Check current Kaldon pricing' }];
      }
    }
    node.children?.forEach(visit);
  };
}
