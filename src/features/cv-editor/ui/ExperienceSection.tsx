import {
  MAX_COMPANY,
  MAX_EXPERIENCES,
  MAX_HIGHLIGHTS,
  MAX_LOCATION,
  MAX_ROLE,
  type CvState,
} from '@/entities/cv';
import { Button, Icon, IconButton } from '@/shared/ui/atoms';
import { LabeledInput, LabeledTextarea } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import type { CvEditorActions } from '../model';

export interface ExperienceSectionProps {
  cv: CvState;
  actions: CvEditorActions;
}

/** Domain organism: daftar pengalaman kerja dinamis (maks. 10) + status "Masih bekerja". */
export function ExperienceSection({ cv, actions }: ExperienceSectionProps) {
  const atLimit = cv.experiences.length >= MAX_EXPERIENCES;

  return (
    <section className="form-card" aria-labelledby="card-experience-title">
      <h3 className="form-card__title" id="card-experience-title">
        <span className="step-num" aria-hidden="true">
          3
        </span>
        Pengalaman kerja
      </h3>
      <div className="cv-entries" id="cv-experiences">
        {cv.experiences.map((item, index) => {
          const n = index + 1;
          return (
            <div className="cv-entry" data-entry-id={item.id} key={item.id}>
              <div className="cv-entry__head">
                <span className="cv-entry__num">Pengalaman {String(n).padStart(2, '0')}</span>
                <IconButton
                  label={`Hapus pengalaman ${n}`}
                  className="item-row__remove"
                  onClick={() => actions.removeExperience(item.id)}
                >
                  <Icon name="trash" />
                </IconButton>
              </div>
              <FieldGroup className="cv-entry__grid">
                <LabeledInput
                  id={`exp-role-${item.id}`}
                  label="Posisi / jabatan"
                  type="text"
                  maxLength={MAX_ROLE}
                  placeholder="Contoh: Frontend Developer"
                  value={item.role}
                  onChange={(event) =>
                    actions.setExperienceField(item.id, 'role', event.target.value)
                  }
                />
                <LabeledInput
                  id={`exp-company-${item.id}`}
                  label="Perusahaan / instansi"
                  type="text"
                  maxLength={MAX_COMPANY}
                  placeholder="Contoh: PT Nusantara Digital"
                  value={item.company}
                  onChange={(event) =>
                    actions.setExperienceField(item.id, 'company', event.target.value)
                  }
                />
                <LabeledInput
                  id={`exp-location-${item.id}`}
                  label="Lokasi"
                  optional
                  type="text"
                  maxLength={MAX_LOCATION}
                  placeholder="Contoh: Bandung"
                  value={item.location}
                  onChange={(event) =>
                    actions.setExperienceField(item.id, 'location', event.target.value)
                  }
                />
                <LabeledInput
                  id={`exp-start-${item.id}`}
                  label="Mulai"
                  type="month"
                  value={item.startMonth}
                  onChange={(event) =>
                    actions.setExperienceField(item.id, 'startMonth', event.target.value)
                  }
                />
                <LabeledInput
                  id={`exp-end-${item.id}`}
                  label="Selesai"
                  optional
                  type="month"
                  value={item.endMonth}
                  disabled={item.current}
                  onChange={(event) =>
                    actions.setExperienceField(item.id, 'endMonth', event.target.value)
                  }
                />
              </FieldGroup>
              <label className="cv-check">
                <input
                  id={`exp-current-${item.id}`}
                  type="checkbox"
                  checked={item.current}
                  onChange={(event) =>
                    actions.setExperienceField(item.id, 'current', event.target.checked)
                  }
                />
                <span>Masih bekerja di sini</span>
              </label>
              <LabeledTextarea
                id={`exp-highlights-${item.id}`}
                label="Poin pencapaian"
                optional
                rows={3}
                maxLength={MAX_HIGHLIGHTS}
                placeholder={'Satu baris = satu poin.\nContoh: Meningkatkan skor performa halaman dari 68 menjadi 94.'}
                fieldClassName="field--full cv-entry__highlights"
                value={item.highlights}
                onChange={(event) =>
                  actions.setExperienceField(item.id, 'highlights', event.target.value)
                }
              />
            </div>
          );
        })}
      </div>
      <div className="items-actions">
        <Button variant="dashed" onClick={actions.addExperience} disabled={atLimit}>
          <Icon name="plus" />
          Tambah pengalaman
        </Button>
        <span className="items-count" aria-live="polite">
          {atLimit
            ? `Maksimal ${MAX_EXPERIENCES} pengalaman tercapai.`
            : `${cv.experiences.length} pengalaman`}
        </span>
      </div>
      <p className="field-note">
        Urutkan dari yang terbaru. Centang <strong>Masih bekerja di sini</strong> agar kolom
        selesai dinonaktifkan dan periode ditulis &ldquo;Sekarang&rdquo;.
      </p>
    </section>
  );
}
