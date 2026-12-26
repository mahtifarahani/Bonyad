# @bonyad/agent

Lets the AI assistant you already have show real UI in its chat: figures, charts, lists, a record's
card, steps to follow. It is one tool for your model and one React component for your chat. It brings no
model, no server and no chat window.

> Not on npm yet. It works inside this repository, and its first release is a decision still to make.

## How it works

1. A person asks "how were sales this month?".
2. The model calls the tool and **names** what to show:

   ```json
   {
     "range": "thisMonth",
     "blocks": [
       { "kind": "stat", "source": "sales", "compare": true },
       { "kind": "chart", "source": "sales", "by": "day" }
     ]
   }
   ```

3. Your app loads the data, in the browser, with the person's own session.
4. `<UiView>` draws it with `@bonyad/ui`, in the person's language and direction.
5. The model gets one short line per block back, and writes its sentence.

The model never writes a figure, a colour or markup, so it can't show a wrong number or break the page.
It learns only what a source chooses to `tell` it.

## Use it

```tsx
import { card, createUiTool, list, metric, UiView } from '@bonyad/agent'

const showUi = createUiTool({
  locale: 'fa-IR',
  sources: {
    sales: metric({
      title: 'فروش',
      about: 'money from paid orders', // for the model
      unit: 'money',
      better: 'up', // which way is good news
      by: ['day', 'status'], // what a chart can split it by
      tell: true, // the model may read the figure
      allowed: () => can('orders.read'),
      load: ({ range, by, compare, signal }) =>
        api.sales({ from: range.from, to: range.to, by, compare }, { signal }),
      open: ({ range }) => navigate({ to: '/orders', search: range }), // "See all"
    }),
    waiting_orders: list({
      title: 'در انتظار پرداخت',
      about: 'orders not paid yet',
      columns: [
        { key: 'code', label: 'کد' },
        { key: 'total', label: 'مبلغ', format: 'money' },
      ],
      load: ({ signal }) => api.waitingOrders({ limit: 5 }, { signal }),
    }),
    order: card({
      title: 'سفارش',
      about: 'where one order is now',
      id: 'the order code, like ORD-1042',
      load: ({ id, signal }) => api.order(id, { signal }), // null when there is none
      render: (order) => <OrderCard order={order} />, // your own component
      tell: (order) => `status: ${order.status}`,
    }),
  },
  actions: {
    support: {
      label: 'گفت‌وگو با پشتیبان',
      about: 'when the person is stuck',
      run: openSupport,
    },
  },
})
```

Give the model `showUi.name`, `showUi.description` and `showUi.parameters` (plain JSON Schema). When it
calls the tool:

```tsx
const [view, setView] = useState<UiViewState>()

const result = await showUi.run(call.arguments, { onChange: setView })
// send `result` back to the model as the tool's answer

return view && <UiView tool={showUi} view={view} />
```

`onChange` is called each time a block loads, so the person sees skeletons first. The view is a plain
object: keep it in the message's state.

A whole page that does this is in the demo:
[`apps/demo/src/modules/Assistant`](../../apps/demo/src/modules/Assistant).

### A chat widget that runs tools in the page

Some widgets take tools as objects with `run` and `render`. `pageTool` gives them that shape, and answers
before the widget's own deadline even when a block is still loading:

```tsx
<ChatWidget tools={[pageTool(showUi)]} />
```

If the widget's server keeps the tool's definition, publish `name`, `version`, `description` and
`parameters` there, and raise `version` when the sources change. A published definition is the same for
everyone, so make it with every source allowed; one this person may not see then shows "no access".

## What the model can show

| Kind    | What                                              | From               |
| ------- | ------------------------------------------------- | ------------------ |
| `stat`  | A figure, with its change since the period before | `metric`           |
| `chart` | Days as a line, names as bars                     | `metric` with `by` |
| `list`  | The first rows of a table                         | `list`             |
| `card`  | Your own component                                | `card`             |
| `steps` | What to do, in order                              | the model's words  |
| `facts` | Labels with values                                | the model's words  |
| `table` | A comparison                                      | the model's words  |
| `note`  | One thing to be careful about                     | the model's words  |

The last four are for answers from your documents. They are always drawn as text, never as markup.
With no sources at all, the tool offers only these.

## Styles

- **A page with Bonyad and Tailwind:** let Tailwind see the classes, next to your other imports:

  ```css
  @source '../node_modules/@bonyad/agent/dist';
  ```

- **Any other page, such as a chat widget on a site:** `import '@bonyad/agent/styles.css'` once. Every rule
  in it is under `.bonyad-view`, so it changes nothing else on the page, and a widget's own reset can't
  flatten the cards.

Colours and the font are CSS variables: set them on `.bonyad-view` (`--primary`, `--card`,
`--ui-font-sans`). The view is dark when the page has the class `dark`; for a dark chat on a
light page pass `className="dark"` to `<UiView>` or to `pageTool`.

## What strict hosts ask for

The schema has an object at the root, `additionalProperties: false` everywhere, at most three levels, a
bound on every string and array, and no `$ref`, union or `pattern`. A test holds it to that.

## Safety

- `allowed` only hides. **Your API authorizes every request.**
- `id` comes from the model: treat it like anything typed by a person.
- `tell` is what leaves for the model's provider. Leave names, phone numbers and addresses out.
- An action is a button. The model can offer it; only the person presses it.
