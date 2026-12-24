# Kaldon marketing page checks

Use this alongside the [customer review guide](https://github.com/seanpercytravis/product-discovery-dashboard/blob/main/docs/customer-ux-review.md). It covers the 30 public [Laws of UX](https://lawsofux.com/). The private card deck was not available. Apply each principle to the decision on the page. A visit to the privacy policy and a visit to pricing have different goals.

| Principles | What a visitor should experience | How to check |
| --- | --- | --- |
| Hick’s law, choice overload, Occam’s razor | A new buyer sees one subscription and one main action. | Open home, pricing and each seller route. Disable the offer feed. Confirm no stale purchase link or fallback price appears. |
| Cognitive load, chunking, Miller’s law, working memory | A reader can find what the product solves, how to check it and what to do next. | Read the bottle example, five steps and a buyer guide. Review scan attempts, full reports and paid tools together. |
| Fitts’s law, aesthetic-usability effect, selective attention, Von Restorff effect | The primary action is easy to recognize and reach. | Check small phones and desktops, keyboard focus, touch sizes, contrast and overlap with the header or consent controls. |
| Proximity, common region, similarity, Prägnanz, uniform connectedness | A heading, its details and the related action stay together. | Check the shared page frame, comparison questions, numbered steps, pricing box, links and captions. Inspect line wrapping at 320 pixels. |
| Jakob’s law, mental models, Postel’s law | The menu, links and buttons work as expected. Visitors can recover from missing links, declined cookies or unavailable pricing. | Open menus with a keyboard and close with Escape. Use touch, the skip link and contact fallback. Check the 404 and policy jump links. |
| Doherty threshold, flow, goal-gradient effect, Zeigarnik effect | Visitors get immediate feedback and can continue without starting over. | Switch the product example between Problem, Fix and Test. Verify the selected state, link destinations and campaign parameters. Follow the step to the next decision. |
| Cognitive bias, Pareto principle, serial position effect, peak-end rule | The first promise matches the page and final action. No invented popularity, demand or savings. | Check the preview, headline, sources, dates, first action and ending. Address high-impact failures first. Measure signups and paid conversions separately. |
| Parkinson’s law, paradox of the active user, Tesler’s law | A visitor can explore a real report and try a product decision without a tutorial or signup. | Check the ungated report link, simple example, current terms and email draft. Leave product orders and publication decisions with the seller. |

Run `pnpm run build` before release. The build tests every rendered route for key structure, retired offers, links and preview files. Review interaction and copy separately. Automated checks cannot establish customer comprehension, compliance, or conversion lift.
