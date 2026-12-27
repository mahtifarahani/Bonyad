## [1.2.2](https://github.com/mahtifarahani/Bonyad/compare/1.2.1...1.2.2) (2026-12-27)

### Bug Fixes

* **ravand:** close the phone sidebar when a menu link is followed ([d90d22b](https://github.com/mahtifarahani/Bonyad/commit/d90d22bd609bcfa3f8e073f098604f0b9847abb7))

## [1.2.1](https://github.com/mahtifarahani/Bonyad/compare/1.2.0...1.2.1) (2026-12-26)

### Bug Fixes

* **demo:** keep the permission matrix header in place while its rows scroll ([11354a9](https://github.com/mahtifarahani/Bonyad/commit/11354a9b8fd54347b35b887f7a89862844a423c8))
* **ui:** keep the colours of an avatar or badge in a highlighted menu item ([73e4e2f](https://github.com/mahtifarahani/Bonyad/commit/73e4e2f8b419e66ad7e49b6d259739070310655d))

## [1.2.0](https://github.com/mahtifarahani/Bonyad/compare/1.1.0...1.2.0) (2026-12-26)

### Features

* **landing:** redesign benchmark page, unify labels, and show file tree ([b58f97f](https://github.com/mahtifarahani/Bonyad/commit/b58f97f82e8d2f67d4e68ef7fbecd4f066e57116))

### Bug Fixes

* **ravand:** center loading spinner in viewport and layout containers ([cd5d8f1](https://github.com/mahtifarahani/Bonyad/commit/cd5d8f12060e4661454a35aef94fcfb8281bc6ad))

## [1.1.0](https://github.com/mahtifarahani/Bonyad/compare/1.0.0...1.1.0) (2026-12-26)

### Features

* **landing:** add the benchmark page and prerender every page in eight languages ([6b71ed5](https://github.com/mahtifarahani/Bonyad/commit/6b71ed55f9cdc142db6a3a49c56d1a7350ab85e8))
* **ravand-mcp:** check for a missing currency and list the files of each recipe ([a693b80](https://github.com/mahtifarahani/Bonyad/commit/a693b805238d1c0a216d66e094267ec77ea47d0b))
* **ui:** let one amount have its own currency ([c933133](https://github.com/mahtifarahani/Bonyad/commit/c93313324bd8d972bf2d9fdb8cae3905f9d6ff33))

### Bug Fixes

* **landing:** prerender from the packages' source, so a deploy without built packages works ([1ce4798](https://github.com/mahtifarahani/Bonyad/commit/1ce4798bb29463c9d9930c6304a83ca9731ecd88))
* **ravand:** show server errors without fields and open a record without a remembered list ([3c230f2](https://github.com/mahtifarahani/Bonyad/commit/3c230f24f375b605fadb94898d03d9ddffaf52ec))
* **ui:** show partial selection, cut long labels with an ellipsis and survive invalid dates ([45c3de7](https://github.com/mahtifarahani/Bonyad/commit/45c3de79f766e39eb7599260e2ef2b08ca1801f4))

## [1.0.0](https://github.com/mahtifarahani/Bonyad/compare/0.16.0...1.0.0) (2026-12-26)

### ⚠ BREAKING CHANGES

* **ravand:** showModal, hideModal and useModal no longer take a modal id, useModal() gives only
  visible, hide, remove, resolve and reject, and showModal asks for the modal's required props. The
  types ModalHandler and ModalComponent replace the ones of @ebay/nice-modal-react.

### Features

* **demo:** add returns, discounts, notifications, login and team pages ([210a74f](https://github.com/mahtifarahani/Bonyad/commit/210a74fe19728622dc27f9cd6fded0e53765c4fe))
* **landing:** put the docs in eight languages, with live previews and Markdown for agents ([a1e6946](https://github.com/mahtifarahani/Bonyad/commit/a1e6946c04edfb955d79170bc38114640f201a62))
* **ravand:** add RecordPager, row actions, page widths and sticky form actions ([04838b4](https://github.com/mahtifarahani/Bonyad/commit/04838b4047370507e0a51e389f7b2dde6cf8bcf6))
* **ravand:** give modals their own types and accept any newer ui of the same major ([9c2a8cf](https://github.com/mahtifarahani/Bonyad/commit/9c2a8cf3c9e0d7758d64209dc0359c52e34168f6))
* **ui:** open every overlay as a drawer on phones and add Truncate ([607486e](https://github.com/mahtifarahani/Bonyad/commit/607486e562798242c5019ada8d62bb239fd59f56))
* **ui:** work from React Server Components and drop the shadcn dependency ([a5b5a78](https://github.com/mahtifarahani/Bonyad/commit/a5b5a781796cacca7d41c350ed51ba5339803480))

### Bug Fixes

* **landing:** bring the libraries the live examples import ([c5508c8](https://github.com/mahtifarahani/Bonyad/commit/c5508c836237b6d0a518c617a917e54d65be2dad))
* **ravand:** say that showModal may give undefined, and how to type its result ([0d3faad](https://github.com/mahtifarahani/Bonyad/commit/0d3faadce3c53f97d0afe0cf6ea72a2b57f61876))
* **ui-mcp:** ask for the libraries an app imports from behind a component ([5e0f092](https://github.com/mahtifarahani/Bonyad/commit/5e0f0921ff749f12085a3c1b3300d96a6d8b063c))

## [0.16.0](https://github.com/mahtifarahani/Bonyad/compare/0.15.0...0.16.0) (2026-12-25)

### Features

* **landing:** eight languages and a guide to the four packages ([967b989](https://github.com/mahtifarahani/Bonyad/commit/967b989f375a6b8c244eebf08020c24a4ed992d4))
* support any language, set apart from the reading direction ([67b3a74](https://github.com/mahtifarahani/Bonyad/commit/67b3a74e05eadac95d2f646387adf2a4ac7e93dd))
* **ui:** brighter status colours with a soft shade for tints ([238b6a3](https://github.com/mahtifarahani/Bonyad/commit/238b6a33b5a44b21c41b8695754ed542020aac65))

### Bug Fixes

* start the MCP servers with pnpm dlx and npx ([2454231](https://github.com/mahtifarahani/Bonyad/commit/2454231a5fab68869dc2e1f25d28abeab54c14a3))

## [0.15.0](https://github.com/mahtifarahani/Bonyad/compare/0.14.1...0.15.0) (2026-12-22)

### Features

* **ravand-mcp:** scaffold a panel that runs without extra setup ([39e66e3](https://github.com/mahtifarahani/Bonyad/commit/39e66e3b49c7d26ec912f2534f0acb42f0f7a85d))
* **ravand:** fix what a real panel rebuild found ([7968c8b](https://github.com/mahtifarahani/Bonyad/commit/7968c8b1b722e60b385279283465df3707ea47e6))
* **ui:** add status colours and a color prop apart from variant ([c2e8634](https://github.com/mahtifarahani/Bonyad/commit/c2e863441a41650d142eb0ac8092a0fd81f39d37))

## [0.14.1](https://github.com/mahtifarahani/Bonyad/compare/0.14.0...0.14.1) (2026-12-22)

### Bug Fixes

* **ravand:** open a new page at its top and restore the scroll on Back ([cd2bcd0](https://github.com/mahtifarahani/Bonyad/commit/cd2bcd069826853b9ae7f68630fa103e87d11f39))
* **ravand:** show long menu titles in full in the mobile menu ([b432e08](https://github.com/mahtifarahani/Bonyad/commit/b432e081661b58f8df9e4a973705664789726db6))
* **ravand:** stop React's script tag error from next-themes in the console ([aed632b](https://github.com/mahtifarahani/Bonyad/commit/aed632bfc8ee20897e96715856d287b898a78359))
* **sketch:** select the clicked instance of a shared component ([3e6de74](https://github.com/mahtifarahani/Bonyad/commit/3e6de74da61ac8a51af37273f784609019867f69))
* **ui:** give CardAction only its own width beside the card title ([e218c52](https://github.com/mahtifarahani/Bonyad/commit/e218c52e76cb60856f42fb343fb99929cf0dd38e))
* **ui:** make Command's search field and active option easier to see ([0c0abd9](https://github.com/mahtifarahani/Bonyad/commit/0c0abd97a750714fec9cf548c25b8e861accaca1))

## [0.14.0](https://github.com/mahtifarahani/Bonyad/compare/0.13.0...0.14.0) (2026-12-22)

### Features

* **demo:** show order statuses as tabs on phones and percents in Persian ([af6015f](https://github.com/mahtifarahani/Bonyad/commit/af6015f2d66f5b4742b3d199fc18137655bc582f))
* **landing:** open in the light theme ([4a3bcd6](https://github.com/mahtifarahani/Bonyad/commit/4a3bcd65b01df9281f4456d81fb96ab0736305c6))
* **ravand-mcp:** serve page layout ideas ([b9596ed](https://github.com/mahtifarahani/Bonyad/commit/b9596edbab054496a43822857eac49985d8d9b27))
* **ravand:** give every filter that opens something one look ([093547e](https://github.com/mahtifarahani/Bonyad/commit/093547e4ec8e1068ec76d8969ac36cc12ce5ca1c))
* **ravand:** open the whole menu in a bottom drawer from "More" ([e1b2a94](https://github.com/mahtifarahani/Bonyad/commit/e1b2a949b5d3b9652f30ce50b6015eea8468d69d))
* **ui:** let DateRangePicker take its own trigger content ([4ae2eeb](https://github.com/mahtifarahani/Bonyad/commit/4ae2eeba8de6002fb606e7cf01c1b6f8de9e90ab))
* **ui:** set the type scale per language and centre YekanBakh ([9f8b0d5](https://github.com/mahtifarahani/Bonyad/commit/9f8b0d52dd313c43cc0154e08361b3f8b8df64ae))

### Bug Fixes

* **sketch:** point the start list's chevron forward and group the model list ([a888029](https://github.com/mahtifarahani/Bonyad/commit/a888029cee422971f97f96a2023c7ee56e352815))
* **ui:** make the checkbox tick thicker ([f203225](https://github.com/mahtifarahani/Bonyad/commit/f2032252e00b2abb447be3a5515334245b3b30a5))
* **ui:** measure the bottom navigation indicator without transforms ([2e04b52](https://github.com/mahtifarahani/Bonyad/commit/2e04b5235cece74f0ee03afef792b5b3d62344f1))

## [0.13.0](https://github.com/mahtifarahani/Bonyad/compare/0.12.0...0.13.0) (2026-12-22)

### Features

* **sketch:** add phone and tablet sizes and tidy the preview toolbar ([4c2db9d](https://github.com/mahtifarahani/Bonyad/commit/4c2db9d91821d1cba30373c4a5cbdd0a99076419))

### Bug Fixes

* **sketch:** build the panel in the language the person names ([a0bc0d2](https://github.com/mahtifarahani/Bonyad/commit/a0bc0d23b3779d34db1b8dff20cfe8ce8cb21c7c))
* **sketch:** continue a turn that ends before its plan is finished ([c8a1140](https://github.com/mahtifarahani/Bonyad/commit/c8a1140830451527152ee6c221f403084eb4567f))
* **sketch:** let Select find a demo's elements again ([68749f7](https://github.com/mahtifarahani/Bonyad/commit/68749f7a80e4f06c4dd3be4647e227269ffc8468))
* **sketch:** report table controls that do not fit their cell ([c696376](https://github.com/mahtifarahani/Bonyad/commit/c69637653a0eab437b0e9a75e8db61d1bce89315))
* **sketch:** show new pages in the preview without a reload ([ac84a97](https://github.com/mahtifarahani/Bonyad/commit/ac84a97cf942a399d77fbf8dfe393ae7fcf0a9e8))

## [0.12.0](https://github.com/mahtifarahani/Bonyad/compare/0.11.0...0.12.0) (2026-12-22)

### Features

* **ui:** add NumberStepper quantity input component ([e9d746a](https://github.com/mahtifarahani/Bonyad/commit/e9d746aa19c50cef03e5c0ee4e6c25be9566390b))
* **ui:** document a birth date in DatePicker ([6e85de9](https://github.com/mahtifarahani/Bonyad/commit/6e85de9ea8940d51cdf3b8bda2e6f4901b145f66))
* **ui:** export InputOTP pattern constants and rewrite example imports ([0b9b078](https://github.com/mahtifarahani/Bonyad/commit/0b9b07802c69f8bbfdb55c982624830cc91eb0a4))

### Bug Fixes

* **ravand:** give aria-current to one menu item only ([8d46dc2](https://github.com/mahtifarahani/Bonyad/commit/8d46dc28e6ef61e3ea58c571f7d385ead06557b5))
* **ravand:** mark only the deepest matching menu item ([0238f09](https://github.com/mahtifarahani/Bonyad/commit/0238f09e109c64f743c019c28d4b4c624dc1fc68))
* **sketch:** keep a turn to what was asked and let it finish ([43930a6](https://github.com/mahtifarahani/Bonyad/commit/43930a664e721776c6d734b97f0b31a6225ef6b7))
* **sketch:** resolve a demo's packages when the demos folder is outside the repository ([1615e9c](https://github.com/mahtifarahani/Bonyad/commit/1615e9c07c2a3bfca73154189744db54c074c8db))
* **sketch:** stop preview checks from failing correct demos ([fdd4ddb](https://github.com/mahtifarahani/Bonyad/commit/fdd4ddb16f8fff0619c38abbf5b391d76cfe0fd3))
* **ui-mcp:** say where cn and tv come from ([87a232d](https://github.com/mahtifarahani/Bonyad/commit/87a232da674b2b9f00b5c029c167895c26be2eab))
* **ui-mcp:** state the app setup and keep batched answers under 20 kB ([e78d9a2](https://github.com/mahtifarahani/Bonyad/commit/e78d9a257d8ef79cde6d887e648c6fff585b2182))
* **ui:** accept Persian and Arabic digits in InputOTP ([504943d](https://github.com/mahtifarahani/Bonyad/commit/504943d90b5ec78a4807591313276358b33028c3))
* **ui:** document command, sheet, toggle-group, table and number digits ([949f0c7](https://github.com/mahtifarahani/Bonyad/commit/949f0c7c8544eae139db2b15301a642250c28b2a))
* **ui:** fit initials inside small Avatar without clipping AvatarBadge ([02defe4](https://github.com/mahtifarahani/Bonyad/commit/02defe4ce2ac22cc15a66a299bf8449995d77233))
* **ui:** forward aria-label and getAriaLabel to Slider thumbs ([2d9240c](https://github.com/mahtifarahani/Bonyad/commit/2d9240ce7c8238fd3722a1f2f2b5a8c4a6b35739))
* **ui:** keep bordered CardFooter unclipped when Card has zero padding ([a718c89](https://github.com/mahtifarahani/Bonyad/commit/a718c89a189ac08435eaba832effcc97a04ca73b))
* **ui:** keep CommandDialog's hidden title out of the closed page ([dbd2308](https://github.com/mahtifarahani/Bonyad/commit/dbd2308fdd000162fbb530c966710922165414f2))
* **ui:** keep early toasts and a bordered footer in a form, share the toast guard ([2471ccd](https://github.com/mahtifarahani/Bonyad/commit/2471ccd5a0545b6dae44821e0bea4da135ad542c))
* **ui:** keep InputOTP left-to-right in RTL ([9c4cc67](https://github.com/mahtifarahani/Bonyad/commit/9c4cc67d9f9679ed96b2ecb3e9e3de0e3371ce4c))
* **ui:** keep Sheet, Dialog, and Drawer open when clicking a Sonner toast ([953cd0f](https://github.com/mahtifarahani/Bonyad/commit/953cd0f4b0b4a19b54ebc27e542df2e9906af87a))
* **ui:** keep the link role of a Button or PaginationLink that renders a link ([fd77e57](https://github.com/mahtifarahani/Bonyad/commit/fd77e5716eab918bb6683bd173f6a824e0ebecfa))
* **ui:** let the lint-staged config pass when only ignored files are staged ([c44b9ac](https://github.com/mahtifarahani/Bonyad/commit/c44b9ac219700520e2be1a79f2b6255570e49897))
* **ui:** make the component docs shorter and answer setup, dark mode and dates ([a6a6000](https://github.com/mahtifarahani/Bonyad/commit/a6a600046fe218433700bddfe1ec961b4a7a9ca5))
* **ui:** make the text of a destructive Alert dark enough to read ([afe1dbd](https://github.com/mahtifarahani/Bonyad/commit/afe1dbd9d634adc9b65dba79da1851d5490ab8f7))
* **ui:** scroll overflowing horizontal tabs and allow wrapping ([4b536bf](https://github.com/mahtifarahani/Bonyad/commit/4b536bfcceb014da1562de119b7aaa56614f8762))
* **ui:** show the focus of the calendar's month and year dropdowns ([f67edb9](https://github.com/mahtifarahani/Bonyad/commit/f67edb918bfc9de74d8d73d110a128ba72498afb))

## [0.11.0](https://github.com/mahtifarahani/Bonyad/compare/0.10.0...0.11.0) (2026-12-22)

### Features

* **knowledge:** add automatic one-language note to recipes using demo i18n ([bec9e42](https://github.com/mahtifarahani/Bonyad/commit/bec9e42365dfb0784c78c81fd799594bc0f0e051))
* **ravand-mcp:** add panel scaffold kind and slim recipe payloads ([dbb84d2](https://github.com/mahtifarahani/Bonyad/commit/dbb84d2e079869966c78d1d28065ce392f10c6a4))
* **ravand:** auto-render sortable string column headers and enforce column-label ([c592d0d](https://github.com/mahtifarahani/Bonyad/commit/c592d0d5eb4c56a102c0ed4a7479b8878b45081d))
* **ravand:** merge server-loaded filters, hidden keys and single-title columns ([0e844ae](https://github.com/mahtifarahani/Bonyad/commit/0e844aeccb0b142f6321296e3d1759a9a561a160))
* **ravand:** pass generated filters to DataTableToolbar children and cross-reference cursors ([6a1f92c](https://github.com/mahtifarahani/Bonyad/commit/6a1f92cfd0edcba8a428e38c2b3aa44246699b87))
* **ravand:** read dynamic record breadcrumb titles from route head meta ([ed50ef0](https://github.com/mahtifarahani/Bonyad/commit/ed50ef0531688ede5a92110f84b3959ca37099a6))
* **ravand:** support dynamic filter options and hidden search keys ([65427f6](https://github.com/mahtifarahani/Bonyad/commit/65427f69c8ed213b0cfb3b01c67493bad20a59ce))
* **ui-mcp:** report a Ravand app without Ravand's stylesheet ([ded955f](https://github.com/mahtifarahani/Bonyad/commit/ded955f1a074b6b1fc27dd0a799fbb8c5e96e44f))
* **ui:** add numberToWords for amounts in Persian words ([34fcbc5](https://github.com/mahtifarahani/Bonyad/commit/34fcbc5353dc5d98f34dbaf114e99e5356c8f5e6))
* **ui:** show Persian digits on chart axes and document lines, stacks and tooltips ([86fae59](https://github.com/mahtifarahani/Bonyad/commit/86fae5951417b7470b07e969c10beb5df8fb68ab))

### Bug Fixes

* **ravand-mcp:** improve agent search, tool ergonomics, page-name rule, and scaffold defaults ([9114162](https://github.com/mahtifarahani/Bonyad/commit/9114162483b9f22b0caec393dd8e5cdd4390e4c2))
* **ravand-mcp:** make Ravand recipes self-contained with auto dependency links ([758453b](https://github.com/mahtifarahani/Bonyad/commit/758453b18a02a7b66097ba0d66d36c325f50571e))
* **ravand-mcp:** merge agent guidance fixes and rank specific search aliases first ([a248c71](https://github.com/mahtifarahani/Bonyad/commit/a248c71ce0b2f632778235e40031bef073bb96ac))
* **ravand-mcp:** resolve bound component names like cell.DateCell in ravand_get_api ([143db3e](https://github.com/mahtifarahani/Bonyad/commit/143db3e2f6188cb0b5f66c39266ab41fdfad6bcb))
* **ravand-mcp:** send the sort the mock api reads and never reuse mock ids ([50d1336](https://github.com/mahtifarahani/Bonyad/commit/50d13368771d2f979590c8582baa350e9cb8ab1c))
* **ravand-mcp:** teach plain column headers and accept both page names ([56eb629](https://github.com/mahtifarahani/Bonyad/commit/56eb629b35026b9d4f64e74af937db129a2018fb))
* **ravand:** accept single plain values for multi-value tableSearch filters ([11aeea3](https://github.com/mahtifarahani/Bonyad/commit/11aeea38b3afc1b414b58ba0674c4c1d6127d549))
* **ravand:** ask before leaving a form edited after its save ([f82bc34](https://github.com/mahtifarahani/Bonyad/commit/f82bc343b984b466631693ef3639d80b4fef95d9))
* **ravand:** do not pull the user back to a list they have left ([bc41069](https://github.com/mahtifarahani/Bonyad/commit/bc41069d74742e7df249d36fa1cf01179fd0ade1))
* **ravand:** keep app titles out of the breadcrumb ([da02ebd](https://github.com/mahtifarahani/Bonyad/commit/da02ebddbf8da8d8149093751abe0ce5ef823041))
* **ravand:** keep mobile card titles roomy by wrapping wide row actions ([3e68abd](https://github.com/mahtifarahani/Bonyad/commit/3e68abda51fa633cf4e0f1c377c569332982854e))
* **ravand:** log access denied errors in English ([c1de960](https://github.com/mahtifarahani/Bonyad/commit/c1de960fb0bf78b97faa9f0eaeac7083cc84005d))
* **ravand:** mark a field required only when its schema rejects the empty value ([56aadb5](https://github.com/mahtifarahani/Bonyad/commit/56aadb570c380b4bf6dc25e26e49819c677569d0))
* **ravand:** merge plain filter values, live permissions and record breadcrumbs ([b15bec4](https://github.com/mahtifarahani/Bonyad/commit/b15bec4ecb7bb872c3ec56040e7b5b712bfd6299))
* **ravand:** re-render useCan and useMenu on router.invalidate() ([148cd1f](https://github.com/mahtifarahani/Bonyad/commit/148cd1ffa61f5584328c19397ed9404a4515f512))
* **ravand:** report an empty field.NumberInput as undefined, like MoneyInput ([8f337b1](https://github.com/mahtifarahani/Bonyad/commit/8f337b185f97458b475dcaf78ae2a3be8e356ddf))
* **ravand:** report an out of range number instead of changing it ([3d81c7e](https://github.com/mahtifarahani/Bonyad/commit/3d81c7ed11f8e69c57650e3e8327658bd41d2870))
* **ravand:** show the last page when the list's page is past the end ([af751da](https://github.com/mahtifarahani/Bonyad/commit/af751da70e1325a79a7b1a6a7be819da4296998d))
* **storybook:** keep the public folder in git so a fresh clone builds ([1b6f455](https://github.com/mahtifarahani/Bonyad/commit/1b6f455aabe6c929f1980fc2c09e9a088d0ed6c6))
* **ui-mcp:** answer the first ten items of a long batch and warn about mixed digits ([39e786c](https://github.com/mahtifarahani/Bonyad/commit/39e786cc082293a02543fb0d1065898c3296b473))
* **ui-mcp:** say when there is no such component and name its building blocks ([7660e6e](https://github.com/mahtifarahani/Bonyad/commit/7660e6e5951ba9364a305ad2082f75d804986730))
* **ui:** follow the direction in the date pickers and the additions' texts ([7446d96](https://github.com/mahtifarahani/Bonyad/commit/7446d962d7bd56145ec3fcefb5501aab1a778e53))
* **ui:** let the keyboard scroll a table wider than its container ([bd5b945](https://github.com/mahtifarahani/Bonyad/commit/bd5b945254d890ef5e627f89b5cb8c68bd6052da))
* **ui:** merge direction-aware pickers, accessible combobox and chart fixes ([f436f72](https://github.com/mahtifarahani/Bonyad/commit/f436f727410029e8fb9c202a0ac8ecfdb235f4a9))
* **ui:** name the combobox icon buttons ([03956ec](https://github.com/mahtifarahani/Bonyad/commit/03956ec504b138b378f09af61dc7516a7a99cfac))
* **ui:** put the weekday first in formatDate ([97f8585](https://github.com/mahtifarahani/Bonyad/commit/97f8585614fb43b2ca82d0cda4633a0405679429))

## [0.10.0](https://github.com/mahtifarahani/Bonyad/compare/0.9.0...0.10.0) (2026-12-21)

### Features

* **landing:** add a Sketch page with an animated demo and run guide ([e04b980](https://github.com/mahtifarahani/Bonyad/commit/e04b9801071fc0be5ee57882af57e2db658d30f6))
* **sketch:** bilingual Ravand shell, English chats and per-browser connection ([0143a11](https://github.com/mahtifarahani/Bonyad/commit/0143a11aaf2eb7b5d874d2977d4624a7a9750d78))

## [0.9.0](https://github.com/mahtifarahani/Bonyad/compare/0.8.0...0.9.0) (2026-12-21)

### Features

* **landing:** showcase panel infrastructure and AI guardrails with live examples ([c9d4beb](https://github.com/mahtifarahani/Bonyad/commit/c9d4bebe09e977e5a482f1cbfbfc150644575265))

## [0.8.0](https://github.com/mahtifarahani/Bonyad/compare/0.7.0...0.8.0) (2026-12-21)

### Features

* add animated mobile bottom navigation with Apple safe-area support ([e7057f2](https://github.com/mahtifarahani/Bonyad/commit/e7057f208c309ba17ed3b43fe3be88323de554ac))

### Bug Fixes

* improve mobile responsiveness across card header, panel chrome, and table cells ([254c79e](https://github.com/mahtifarahani/Bonyad/commit/254c79ece0ce1bb8c8c16453e0fb6f98dc4adeb8))

## [0.7.0](https://github.com/mahtifarahani/Bonyad/compare/0.6.0...0.7.0) (2026-12-21)

### Features

* add ravand hotkeys and command palette, ui motion polish, and expanded demo panel ([c5cecdb](https://github.com/mahtifarahani/Bonyad/commit/c5cecdb158cca3cbde6eec84a34690b3b18a33aa))
* **ui:** replace recharts with @tanstack/charts across ui, storybook, and sketch ([a7ba42a](https://github.com/mahtifarahani/Bonyad/commit/a7ba42ae20a3f95304419c9fdf4f4e2309cf165e))

### Bug Fixes

* **evals:** align reference overlays with expanded demo app ([79587c6](https://github.com/mahtifarahani/Bonyad/commit/79587c658b87b892a8ec7c7c7819d792ec704883))
* **ravand-mcp:** avoid Customers name collision with demo in scaffold typecheck ([9fa99fd](https://github.com/mahtifarahani/Bonyad/commit/9fa99fd34309d946f5703e4b25fb840a0196e9ac))
* **ravand:** keep TSDoc attached to createModal ([8d92872](https://github.com/mahtifarahani/Bonyad/commit/8d92872276f056f8df978b503bac0af2d674a431))
* **ravand:** prevent horizontal overflow in FormDialog ([094b755](https://github.com/mahtifarahani/Bonyad/commit/094b7557e52c3f8e8cf12813bc58dbc3df646c64))

## [0.6.0](https://github.com/mahtifarahani/Bonyad/compare/0.5.2...0.6.0) (2026-12-21)

### Features

* **ravand:** fix tableSearch and guard, add LTR i18n, theme provider, tree-shakeable fields, and responsive cards ([4e0c11d](https://github.com/mahtifarahani/Bonyad/commit/4e0c11dcda1cea6d62332b98feddbed2290e4ebd))
* **ui-mcp:** add bonyad-ui doctor CLI, srcDir support, and reduce false positives ([0ca473f](https://github.com/mahtifarahani/Bonyad/commit/0ca473fa6c4d52832e31eaae17ddfd8c5e712baa))
* **ui:** restore sidebar cookie, localize progress, fix RTL password toggle, and clean publish exports ([a68bdce](https://github.com/mahtifarahani/Bonyad/commit/a68bdced1ecc561bc46114d52747b8362d3e018c))

### Bug Fixes

* **ravand-mcp:** fix multi-path check, json flush, singular scaffolds, and add --api-prefix ([af4ef7a](https://github.com/mahtifarahani/Bonyad/commit/af4ef7a9110c3eae5875df037b1172552219816c))
* **table:** float mobile selection bar, remove duplicate checkmarks, and localize date range trigger ([d02d71f](https://github.com/mahtifarahani/Bonyad/commit/d02d71f5211f62f2e45d7a6fecc8ae3bc2b488f2))

## [0.5.2](https://github.com/mahtifarahani/Bonyad/compare/0.5.1...0.5.2) (2026-12-21)

### Bug Fixes

* **packages:** add panel speed and budget-model AI metrics to READMEs ([eac6318](https://github.com/mahtifarahani/Bonyad/commit/eac63180e57188d2e6ddc919d11e0423c22e81f4))

## [0.5.1](https://github.com/mahtifarahani/Bonyad/compare/0.5.0...0.5.1) (2026-12-21)

### Bug Fixes

* **packages:** rewrite npm package READMEs, metadata, and root guide ([b3d3a2f](https://github.com/mahtifarahani/Bonyad/commit/b3d3a2f626bbe268a3b3204682fb084ae497a5dc))

## [0.5.0](https://github.com/mahtifarahani/Bonyad/compare/0.4.0...0.5.0) (2026-12-21)

### Features

* **ui:** build NumberInput and MoneyInput on raqam ([4a10201](https://github.com/mahtifarahani/Bonyad/commit/4a10201aefd4ce06dc43fdb8f653fe2e366b0b34))

## [0.4.0](https://github.com/mahtifarahani/Bonyad/compare/0.3.0...0.4.0) (2026-12-21)

### Features

* **landing:** add Fumadocs guides, client-side navigation and interactive demos ([9340827](https://github.com/mahtifarahani/Bonyad/commit/9340827f43820df9b77a10250901922f96a45b15))

## [0.3.0](https://github.com/mahtifarahani/Bonyad/compare/0.2.0...0.3.0) (2026-12-21)

### Features

* **landing:** add Bonyad landing page and link Vercel homepage in README and npm packages ([f966584](https://github.com/mahtifarahani/Bonyad/commit/f966584bcb3344c558c2c7f6718d3fadae2ee1a4))
* **landing:** redesign bilingual homepage and default to dark mode ([514ed61](https://github.com/mahtifarahani/Bonyad/commit/514ed61e9a57e995257d41acc8c9edcc31024de8))
* **ui:** let apps set their own font per language ([8d91c3a](https://github.com/mahtifarahani/Bonyad/commit/8d91c3a3e97c1b4dcbfea2424b85dc60a507dfb0))

## [0.2.0](https://github.com/mahtifarahani/Bonyad/compare/0.1.0...0.2.0) (2026-12-21)

### Features

* **evals:** add hermetic conditions, telemetry metrics and held-out tasks ([9035639](https://github.com/mahtifarahani/Bonyad/commit/9035639375ee3ff4e13aaa23ab17ee267559ccbc))
* **knowledge:** fix extraction bugs, add compact docs, fields/staticData and cross-links ([8c57af2](https://github.com/mahtifarahani/Bonyad/commit/8c57af2770afe33f7a38a09baaabbe9439fe5045))
* **mcp:** wire ui_doctor files filter, ravand_check fix schema and eval doctor paths ([daab571](https://github.com/mahtifarahani/Bonyad/commit/daab571ae03c999d5dc3ff22251de7e0a8793d4c))
* **ravand-mcp:** add ravand_find, batching, compact api, scaffold locale/routing and http hardening ([be014e3](https://github.com/mahtifarahani/Bonyad/commit/be014e37fb9b401eccd5458e2daccc7930439610))
* **ravand-mcp:** harden ravand_check with self-healing hints and new rules ([9d4afb5](https://github.com/mahtifarahani/Bonyad/commit/9d4afb5eebb9f2a85530f3f97815d62dd16aefbc))
* **ui-mcp:** add batching, compact docs, fuzzy search, structured outputs and http hardening ([1f4d102](https://github.com/mahtifarahani/Bonyad/commit/1f4d1021e0634541333316d037577b2e3b261151))
* **ui-mcp:** unify ui lint core, upgrade ui_doctor and align sketch ([a226598](https://github.com/mahtifarahani/Bonyad/commit/a226598a67a06f0e94659d64ed977493733e33df))

### Bug Fixes

* **ci:** upgrade @semantic-release/release-notes-generator to 15.0.1 ([aca48da](https://github.com/mahtifarahani/Bonyad/commit/aca48dad520cff357ec549cf413976224ed58965))
* **sketch:** raise Chromium test timeout in page-health to 15s ([d9d591f](https://github.com/mahtifarahani/Bonyad/commit/d9d591f33e3caedcc66ef7ac4f70d5f87a58ac52))
