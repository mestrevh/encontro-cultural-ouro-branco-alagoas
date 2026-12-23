import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import {
  within,
  type BoundFunctions,
  type queries as testingLibraryQueries,
} from '@testing-library/dom';
import { Window } from 'happy-dom';

type AstroComponentFactory = Parameters<AstroContainer['renderToString']>[0];
type AstroRenderOptions = Parameters<AstroContainer['renderToString']>[1];
type TestingLibraryQueries = BoundFunctions<typeof testingLibraryQueries>;

export interface RenderAstroResult extends TestingLibraryQueries {
  container: HTMLElement;
  document: Document;
  window: Window;
  html: string;
  queries: TestingLibraryQueries;
  cleanup: () => Promise<void>;
}

const FULL_DOCUMENT_PATTERN = /^\s*(?:<!doctype\s+html|<html[\s>])/i;

export async function renderAstro(
  Component: AstroComponentFactory,
  options?: AstroRenderOptions
): Promise<RenderAstroResult> {
  const astroContainer = await AstroContainer.create();
  const html = await astroContainer.renderToString(Component, options);

  const window = new Window({
    url: 'https://encontroculturalob.com.br/',
    settings: {
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      disableIframePageLoading: true,
    },
  });

  if (FULL_DOCUMENT_PATTERN.test(html)) {
    window.document.open();
    window.document.write(html);
    window.document.close();
  } else {
    window.document.body.innerHTML = html;
  }

  const container = window.document.body as unknown as HTMLElement;
  const queries = within(container);

  return {
    ...queries,
    container,
    document: window.document as unknown as Document,
    window,
    html,
    queries,
    cleanup: async () => {
      await window.happyDOM.close();
    },
  };
}
