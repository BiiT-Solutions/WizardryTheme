# BiitFrontendComponents

This project contains all common components that are used among all Angular projects developed by BiiT. You can take a look here:

[https://biit-solutions.github.io/WizardryTheme](https://biit-solutions.github.io/WizardryTheme)

## Tests

Unit tests for the demo application and all library entry points run with
Vitest. Angular's Zone.js testing support is enabled for `fakeAsync` tests.
The test build uses JIT because many library tests instantiate non-standalone
components outside their declaring modules; `npm run build-library` separately
checks the library's Angular compilation.

```sh
npm ci --ignore-scripts
npm test                    # Run all tests with jsdom
npm run test:browser        # Run in headless Chromium
npm run test:coverage       # Run with coverage in jsdom
npm run test:ci             # Check translations and run browser tests with coverage
```

Browser tests need Chrome/Chromium installed. Set `CHROME_BIN` to its executable
when necessary, or install Playwright's Chromium with `npx playwright install chromium`.
Coverage reports are written under `coverage/unit-tests/`.

The direct `chokidar` 6 development dependency satisfies the optional peer
required by Angular DevKit 22.3; tools requiring older versions retain their
own compatible copies.

The development toolchain uses scoped npm overrides for security fixes:
`http-proxy-middleware` 4.2.2 and `terser` 5.51.4 under Angular's builder;
`@babel/core`, `uuid`, `ajv`, and `picomatch` under Compodoc; and
`webpack-dev-middleware` 7.4.6 under Storybook's Webpack builder.
The Storybook override crosses a major dependency
version and must be retested with both `npm run storybook:fast` and
`npm run build-storybook` when Storybook changes. Remove each override when its
parent dependency includes a fixed version.

The remaining development-only audit findings and their upstream dependencies
are recorded in [the development dependency audit](docs/development-dependency-audit.md).

For accessible slider controls, set `ariaLabel` on single-value and option
sliders, and `minimumAriaLabel` / `maximumAriaLabel` on range sliders. Supply
localized, context-specific names; the defaults are generic English labels.
The ternary toggle also accepts `ariaLabel` for its three-state checkbox.

# Adding a new component

On the path `projects/wizardry-theme` generate a folder for your component. Inside this folder must exist a `src` component a
new folder inside it with the name of your component. For example `projects/wizardry-theme/mycomponent/src/mycustomcomponent`.

Now generate the component and the module files:
```
ng generate module ../../projects/wizardry-theme/mycomponent/src/mycustomcomponent
ng generate component ../../projects/wizardry-theme/mycomponent/src/mycustomcomponent
```

## Define your component
<h3><mark>&nbsp;Important!&nbsp;</mark></h3>

Remember to export your component in the component module: 
mycustomcomponent.module.ts

```typescript
@NgModule({
  declarations: [
    MyCustomComponentComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [MyCustomComponentComponent]
})
export class MyCustomComponentModule { }
```
### Define public-api.ts

Generate a file `public-api.ts` on the `src` folder of your component (`projects/wizardry-theme/mycomponent/src/public-api.ts`)
. And define all the exports in it:

```
/*
 * Public API Surface of wizardry-theme/mycomponent
 */

export * from './mycustomcomponent/my-custom-component.component';
export * from './mycustomcomponent/my-custom-component.module';

```

### Define ng-package.json

Create this file on the root folder of your component (`projects/wizardry-theme/mycomponent/ng-package.json`). This file define the folder structure. As an example:

```
{
  "$schema": "../../../node_modules/ng-packagr/ng-package.schema.json",
  "dest": "../../../dist/wizardry-theme",
  "lib": {
    "entryFile": "src/public-api.ts"
  }
}
```

### Define package.json

Create this file on the root folder of your component (`projects/wizardry-theme/mycomponent/package.json`)Include the dependencies from your component there:

```
{
  "peerDependencies": {
    "@angular/material": "^21.2.13 || ^22.2.6"
  }
}
```

### Add your new library to main `tsconfig.json` file

Open (`tsconfig.json`) file and add your component on section compilerOptions/paths:

```
 "compilerOptions": {
    ...
    "paths": {
      ...
      "wizardry-theme/filter": [
        "projects/wizardry-theme/filter/src/public-api"
      ]
    }
```

You will need this if you want to use this library in other libraries from this project.

To import them you have to use the short path:

```
import {BiitFilterModule} from "@biit-solutions/wizardry-theme/filter";
```

# Stories

After it, create a `stories.ts` file for your component under `src/stories/` folder. Something like `src/stories/mycustomcomponent.stories.ts`:

```
export default {
  title: 'Section/MyComponent',
  decorators: [
    moduleMetadata({
      imports: [MyCustomComponentModule],
    }),
  ],
  args: {
    ...
  },
  argTypes: {
    ...
  }
} as Meta;

const Template: Story<MyCustomComponent> = (args: MyCustomComponent) => ({
  props: args,
  template: `
    <my-custom-component>
      ...
    </my-custom-component>`
}

export const Default = Template.bind({});
Default.args = {
  ...
}
```

### Executing the storybook

To run and test the storybook, simply execute:

```
npm run storybook
```

For daily development, if you want a faster startup without running translation extraction and Compodoc generation first, you can use:

```
npm run storybook:fast
```

### Compiling the storybook

To compile storybook, run next command:

```
npm run build-storybook
```

If you need a faster build without previous translation extraction and Compodoc generation, run:

```
npm run build-storybook:fast
```

### Publishing the storybook

If you need to publish. A script has been created on package.json.
To do it, just run the next command:

```
npm run publish-storybook
```

This command will compile the project it will copy README and package.json to 
the proper dist directory and, finally it will publish.

### Generating compressed distribution

To get a compressed distribution in /dist-zip/storyboo.gz. Simply run: 

```
npm run generate-zip
```

# Translations

### Add transloco to a new project

1. Install transloco dependencies
> **ng** add @jsverse/transloco 

Directory ```./assets/i18n``` will be created with languages selected.

2. Delete ```TranslocoRootModule``` generated by transloco installation. This file is already imported by wizardry-theme library.
3. Edit ```./src/app/app.module.ts``` and change imported TranslocoRootModule and import it from ```wizardry-theme/i18n```
4. On ```transloco.config.js``` add the lib directory (where package.json file is) to import translations:
```json
scopedLibs: [  
  {  
    src: './projects/wizardry-theme/lib1',  
    dist: ['./src/assets/i18n/wizardry-theme']  
  },  
  {  
    src: './projects/wizardry-theme/lib2',  
    dist: ['./src/assets/i18n/wizardry-theme']  
  }  
]
```
5. On ```package.json``` add the next scripts to extract wizardry-theme translations
```json
"scripts": {  
  (...)  
  "transloco:clean": "rimraf ./src/assets/i18n/wizardry-theme",  
  "transloco:extract": "npm run transloco:clean && node ./scripts/transloco-scoped-libs.mjs",  
  (...)  
}
```
When compiling the project ```npm run transloco:extract``` should be run to copy all wizardry-theme translations to ```./assets/i18n/wizardry-theme```



### How to translate your libraries with transloco

1. On your library ```src``` directory create a new one and named ```i18n```
2. Add as much json files as languages supported. ie. en.json, es.json, nl.json
3. On your library package.json add the i18n directives as next:
```json
 "i18n": [  
          {  
            "scope": "lib_name",  
            "path": "src/i18n"  
          }  
]
```
4. On your main lib module import ```TranslocoRootModule``` from ```wizardry-theme/i18n```
5. Add as well on main lib module next provider:
```json
providers: [{  
  provide: TRANSLOCO_SCOPE,  
  useValue: {scope: 'wizardry-theme/lib_name', alias: "lib_alias"}  
}]  
```

6. To translate a string in your libary use [transloco api](https://ngneat.github.io/transloco/docs/translation-in-the-template).
```html
<div>{{'lib_alias.translation_key' | transloco}}</div>
```
