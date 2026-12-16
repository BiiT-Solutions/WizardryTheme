import {GenericFilter} from './generic-filter';

describe('GenericFilter', () => {
  it('matches primitive values ignoring case by default', () => {
    const row = {name: 'Dwight', age: 30};

    const result = GenericFilter.filter(row, 'dwight');

    expect(result).toBe(true);
  });

  it('supports partial matching when includes=true', () => {
    const row = {title: 'Assistant to the Regional Manager'};

    const result = GenericFilter.filter(row, 'regional', true);

    expect(result).toBe(true);
  });

  it('searches recursively in nested arrays and objects', () => {
    const row = {
      tags: [{label: 'sales'}, {label: 'paper'}],
      owner: {team: {name: 'Scranton'}},
    };

    expect(GenericFilter.filter(row, 'scranton')).toBe(true);
    expect(GenericFilter.filter(row, 'paper')).toBe(true);
  });

  it('limits search to provided params when params are set', () => {
    const row = {
      name: 'Pam Beesly',
      title: 'Office Administrator',
    };

    const onlyTitleMatch = GenericFilter.filter(row, 'administrator', true, false, ['title']);
    const excludedNameMatch = GenericFilter.filter(row, 'pam', true, false, ['title']);

    expect(onlyTitleMatch).toBe(true);
    expect(excludedNameMatch).toBe(false);
  });

  it('distinguishes exact and case-sensitive searches', () => {
    const row = {name: 'Alice', active: true, score: 42, nested: null};
    expect(GenericFilter.filter(row, 'alice')).toBe(true);
    expect(GenericFilter.filter(row, 'alice', false, true)).toBe(false);
    expect(GenericFilter.filter(row, 'Ali', true, true)).toBe(true);
    expect(GenericFilter.filter(row, '42')).toBe(true);
    expect(GenericFilter.filter(row, 'true')).toBe(true);
    expect(GenericFilter.filter(row, 'missing')).toBe(false);
  });
});


