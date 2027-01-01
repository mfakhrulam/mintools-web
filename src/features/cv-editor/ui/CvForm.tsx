import {
  MAX_EMAIL,
  MAX_FULL_NAME,
  MAX_HEADLINE,
  MAX_LOCATION,
  MAX_PHONE,
  MAX_SUMMARY,
  MAX_WEBSITE,
  type CvState,
} from '@/entities/cv';
import { Button, Icon } from '@/shared/ui/atoms';
import { LabeledInput, LabeledTextarea } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import type { CvEditorActions } from '../model';
import { EducationSection } from './EducationSection';
import { ExperienceSection } from './ExperienceSection';
import { LineListField } from './LineListField';

export interface CvFormProps {
  cv: CvState;
  actions: CvEditorActions;
}

/** Domain organism: formulir CV 5 bab. State & persistensi milik hook induk. */
export function CvForm({ cv, actions }: CvFormProps) {
  const { personal } = cv;

  return (
    <form id="cv-form" autoComplete="off" noValidate onSubmit={(event) => event.preventDefault()}>
      <section className="form-card" aria-labelledby="card-personal-title">
        <h3 className="form-card__title" id="card-personal-title">
          <span className="step-num" aria-hidden="true">
            1
          </span>
          Data diri &amp; kontak
        </h3>
        <FieldGroup className="field-grid">
          <LabeledInput
            id="cv-full-name"
            label="Nama lengkap"
            type="text"
            maxLength={MAX_FULL_NAME}
            placeholder="Contoh: Raka Pratama"
            fieldClassName="field--full"
            value={personal.fullName}
            onChange={(event) => actions.setField('fullName', event.target.value)}
          />
          <LabeledInput
            id="cv-headline"
            label="Headline / posisi yang dituju"
            optional
            type="text"
            maxLength={MAX_HEADLINE}
            placeholder="Contoh: Frontend Developer"
            fieldClassName="field--full"
            value={personal.headline}
            onChange={(event) => actions.setField('headline', event.target.value)}
          />
          <LabeledInput
            id="cv-email"
            label="Email"
            optional
            type="email"
            maxLength={MAX_EMAIL}
            placeholder="nama@email.com"
            spellCheck={false}
            autoCapitalize="off"
            value={personal.email}
            onChange={(event) => actions.setField('email', event.target.value)}
          />
          <LabeledInput
            id="cv-phone"
            label="Telepon / WhatsApp"
            optional
            type="tel"
            maxLength={MAX_PHONE}
            placeholder="+62 812-0000-0000"
            value={personal.phone}
            onChange={(event) => actions.setField('phone', event.target.value)}
          />
          <LabeledInput
            id="cv-location"
            label="Kota / domisili"
            optional
            type="text"
            maxLength={MAX_LOCATION}
            placeholder="Contoh: Bandung, Jawa Barat"
            value={personal.location}
            onChange={(event) => actions.setField('location', event.target.value)}
          />
          <LabeledInput
            id="cv-website"
            label="Portofolio / LinkedIn"
            optional
            type="text"
            maxLength={MAX_WEBSITE}
            placeholder="Contoh: rakapratama.id atau linkedin.com/in/raka"
            spellCheck={false}
            autoCapitalize="off"
            value={personal.website}
            onChange={(event) => actions.setField('website', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Hanya kontak yang kamu isi yang tercetak di kepala CV. Tanpa foto dan tanpa kolom
          sensitif—cukup informasi yang relevan untuk lamaran.
        </p>
      </section>

      <section className="form-card" aria-labelledby="card-summary-title">
        <h3 className="form-card__title" id="card-summary-title">
          <span className="step-num" aria-hidden="true">
            2
          </span>
          Ringkasan profil
        </h3>
        <FieldGroup className="field-grid">
          <LabeledTextarea
            id="cv-summary"
            label="Ringkasan profil"
            optional
            rows={4}
            maxLength={MAX_SUMMARY}
            placeholder="2–3 kalimat tentang pengalaman, keahlian utama, dan apa yang kamu cari."
            fieldClassName="field--full"
            value={personal.summary}
            onChange={(event) => actions.setField('summary', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Tulis singkat dan konkret. Kalimat pertama sebaiknya menyebut posisi atau keahlian
          utamamu.
        </p>
      </section>

      <ExperienceSection cv={cv} actions={actions} />
      <EducationSection cv={cv} actions={actions} />

      <section className="form-card" aria-labelledby="card-lists-title">
        <h3 className="form-card__title" id="card-lists-title">
          <span className="step-num" aria-hidden="true">
            5
          </span>
          Keahlian, bahasa &amp; sertifikasi
        </h3>
        <FieldGroup className="field-grid">
          <LineListField
            id="cv-skills"
            label="Keahlian"
            rows={4}
            placeholder={'Satu baris satu keahlian.\nContoh: React, TypeScript, Figma'}
            fieldClassName="field--full cv-list-field"
            items={cv.skills}
            onChange={(text) => actions.setList('skills', text)}
          />
          <LineListField
            id="cv-languages"
            label="Bahasa"
            rows={3}
            placeholder={'Satu baris satu bahasa.\nContoh: Indonesia — Native'}
            fieldClassName="field--full cv-list-field"
            items={cv.languages}
            onChange={(text) => actions.setList('languages', text)}
          />
          <LineListField
            id="cv-certifications"
            label="Sertifikasi & penghargaan"
            rows={3}
            placeholder={'Satu baris satu sertifikasi atau penghargaan.\nContoh: Sertifikasi Front-End Developer — Dicoding (2022)'}
            fieldClassName="field--full cv-list-field"
            items={cv.certifications}
            onChange={(text) => actions.setList('certifications', text)}
          />
        </FieldGroup>
        <p className="field-note">
          Satu baris = satu entri; baris kosong diabaikan. Bagian yang kosong tidak dicetak di
          CV.
        </p>
      </section>

      <div className="form-actions">
        <p className="form-actions__hint">
          <Icon name="lock" size={16} />
          Data tersimpan otomatis di browser ini.
        </p>
        <Button variant="primary" size="large" onClick={actions.downloadPdf}>
          <Icon name="download" />
          Unduh PDF
        </Button>
      </div>
    </form>
  );
}
