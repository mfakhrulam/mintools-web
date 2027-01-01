import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CvDocument, createSampleState, type CvState } from '@/entities/cv';

const render = (cv: CvState) => renderToStaticMarkup(createElement(CvDocument, { cv }));

describe('CvDocument — IPK/Nilai pendidikan', () => {
  it('menampilkan grade pada blok pendidikan', () => {
    const state = createSampleState();
    state.educations[0].grade = 'IPK 3,74/4,00';
    const html = render(state);
    expect(html).toContain('IPK 3,74/4,00');
    expect(html).toContain('cv__entry-grade');
    expect(html).toContain('S1 Teknik Informatika');
  });

  it('grade kosong tidak menambahkan baris atau bagian', () => {
    const state = createSampleState();
    state.educations[0].grade = '';
    const html = render(state);
    expect(html).not.toContain('cv__entry-grade');
    expect(html).toContain('S1 Teknik Informatika');
  });

  it('grade hanya diisi tidak membuat CV kosong', () => {
    const state = createSampleState();
    state.personal.fullName = '';
    state.personal.headline = '';
    state.personal.email = '';
    state.personal.phone = '';
    state.personal.location = '';
    state.personal.website = '';
    state.personal.summary = '';
    state.experiences = [];
    state.educations = [{ ...state.educations[0], id: 'edu-only', grade: 'Nilai A' }];
    const html = render(state);
    expect(html).toContain('Nilai A');
    expect(html).not.toContain('cv__empty');
  });
});
