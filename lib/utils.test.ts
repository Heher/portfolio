import { describe, expect, it } from 'vitest';

import { cn, getUIHeadingTransitionName } from './utils';

describe('cn', () => {
  it('lets a later Tailwind class override a conflicting earlier one', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('drops falsy values', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });
});

describe('getUIHeadingTransitionName', () => {
  it('turns a path into a view transition name', () => {
    expect(getUIHeadingTransitionName('/demos/product-page')).toBe('ui-heading-demos-product-page');
  });

  it('ignores leading and trailing slashes', () => {
    expect(getUIHeadingTransitionName('//demos/tables/')).toBe('ui-heading-demos-tables');
  });
});
