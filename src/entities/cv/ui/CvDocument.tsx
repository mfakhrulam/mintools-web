import { formatMonthRange, splitLines, type CvState } from '../model';

export interface CvDocumentProps {
  cv: CvState;
}

/**
 * Pratinjau dokumen CV A4. Entity-aware & presentasional: menerima CvState
 * dan memformat periode lewat model entity, tanpa state/fetch lokal fitur.
 * Satu kolom, tanpa foto, teks bisa dibaca mesin (ATS-friendly): nama sebagai
 * judul dokumen, heading per bagian, daftar memakai <ul>/<li>, dan field atau
 * bagian yang kosong disembunyikan. Kelas dasar `.doc` dipinjam dari dokumen
 * invoice agar tetap satu keluarga visual; bagian khas CV diatur di
 * `cv-document.css`. Teks dirender sebagai React nodes (ter-escape).
 */
export function CvDocument({ cv }: CvDocumentProps) {
  const { personal } = cv;
  const fullName = personal.fullName.trim();
  const headline = personal.headline.trim();
  const summary = personal.summary.trim();
  const contacts = [
    personal.email.trim(),
    personal.phone.trim(),
    personal.location.trim(),
    personal.website.trim(),
  ].filter(Boolean);

  const experiences = cv.experiences
    .map((item) => {
      const role = item.role.trim();
      const company = item.company.trim();
      const location = item.location.trim();
      const period = formatMonthRange(item.startMonth, item.endMonth, item.current);
      const highlights = splitLines(item.highlights);
      const hasContent = Boolean(role || company || location || period || highlights.length);
      return { item, role, company, location, period, highlights, hasContent };
    })
    .filter((entry) => entry.hasContent);

  const educations = cv.educations
    .map((item) => {
      const degree = item.degree.trim();
      const school = item.school.trim();
      const location = item.location.trim();
      const grade = item.grade.trim();
      const period = formatMonthRange(item.startMonth, item.endMonth, item.current);
      const description = item.description.trim();
      const hasContent = Boolean(degree || school || location || grade || period || description);
      return { item, degree, school, location, grade, period, description, hasContent };
    })
    .filter((entry) => entry.hasContent);

  const skills = cv.skills.map((item) => item.trim()).filter(Boolean);
  const languages = cv.languages.map((item) => item.trim()).filter(Boolean);
  const certifications = cv.certifications.map((item) => item.trim()).filter(Boolean);

  const isEmpty =
    !fullName &&
    !headline &&
    !summary &&
    contacts.length === 0 &&
    experiences.length === 0 &&
    educations.length === 0 &&
    skills.length === 0 &&
    languages.length === 0 &&
    certifications.length === 0;

  return (
    <article id="cv-preview" className="doc doc--cv" aria-label="Pratinjau CV">
      {isEmpty ? (
        <div className="cv__empty">
          <p className="cv__empty-title">CV kamu masih kosong.</p>
          <p className="cv__empty-note">
            Isi formulir di samping—nama, pengalaman, dan keahlian—lalu pratinjau ini akan
            tersusun otomatis.
          </p>
        </div>
      ) : null}

      <header className="cv__header">
        <h1 className={`cv__name${fullName ? '' : ' is-placeholder'}`}>
          {fullName || 'Nama lengkap'}
        </h1>
        {headline ? <p className="cv__headline">{headline}</p> : null}
        {contacts.length > 0 ? (
          <ul className="cv__contacts" role="list" aria-label="Kontak">
            {contacts.map((contact, index) => (
              <li className="cv__contact" key={`${contact}-${index}`}>
                {contact}
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      {summary ? (
        <section className="cv__section" aria-labelledby="cv-section-summary">
          <h2 className="cv__section-title" id="cv-section-summary">
            Ringkasan Profil
          </h2>
          <p className="cv__summary">{summary}</p>
        </section>
      ) : null}

      {experiences.length > 0 ? (
        <section className="cv__section" aria-labelledby="cv-section-experience">
          <h2 className="cv__section-title" id="cv-section-experience">
            Pengalaman Kerja
          </h2>
          <div className="cv__entries">
            {experiences.map(({ item, role, company, location, period, highlights }) => {
              const subline = [company, location].filter(Boolean).join(' · ');
              return (
                <div className="cv__entry" key={item.id}>
                  <div className="cv__entry-head">
                    <div className="cv__entry-main">
                      {role ? <h3 className="cv__entry-title">{role}</h3> : null}
                      {subline ? <p className="cv__entry-sub">{subline}</p> : null}
                    </div>
                    {period ? <p className="cv__entry-period">{period}</p> : null}
                  </div>
                  {highlights.length > 0 ? (
                    <ul className="cv__bullets" role="list">
                      {highlights.map((line, index) => (
                        <li key={`${item.id}-h-${index}`}>{line}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {educations.length > 0 ? (
        <section className="cv__section" aria-labelledby="cv-section-education">
          <h2 className="cv__section-title" id="cv-section-education">
            Pendidikan
          </h2>
          <div className="cv__entries">
            {educations.map(({ item, degree, school, location, grade, period, description }) => {
              const subline = [school, location].filter(Boolean).join(' · ');
              return (
                <div className="cv__entry" key={item.id}>
                  <div className="cv__entry-head">
                    <div className="cv__entry-main">
                      {degree ? <h3 className="cv__entry-title">{degree}</h3> : null}
                      {subline ? <p className="cv__entry-sub">{subline}</p> : null}
                      {grade ? <p className="cv__entry-grade">{grade}</p> : null}
                    </div>
                    {period ? <p className="cv__entry-period">{period}</p> : null}
                  </div>
                  {description ? <p className="cv__entry-desc">{description}</p> : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {skills.length > 0 ? (
        <section className="cv__section" aria-labelledby="cv-section-skills">
          <h2 className="cv__section-title" id="cv-section-skills">
            Keahlian
          </h2>
          <ul className="cv__skills" role="list">
            {skills.map((skill, index) => (
              <li key={`${skill}-${index}`}>{skill}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {languages.length > 0 ? (
        <section className="cv__section" aria-labelledby="cv-section-languages">
          <h2 className="cv__section-title" id="cv-section-languages">
            Bahasa
          </h2>
          <ul className="cv__inline-list" role="list">
            {languages.map((language, index) => (
              <li key={`${language}-${index}`}>{language}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {certifications.length > 0 ? (
        <section className="cv__section" aria-labelledby="cv-section-certifications">
          <h2 className="cv__section-title" id="cv-section-certifications">
            Sertifikasi &amp; Penghargaan
          </h2>
          <ul className="cv__bullets" role="list">
            {certifications.map((certification, index) => (
              <li key={`${certification}-${index}`}>{certification}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {!isEmpty ? (
        <footer className="doc__footer cv__footer">
          <span>Dibuat dengan mintools</span>
          <span>CV · A4</span>
        </footer>
      ) : null}
    </article>
  );
}
