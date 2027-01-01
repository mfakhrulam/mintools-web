import {
  MAX_DEGREE,
  MAX_EDUCATION_GRADE,
  MAX_EDUCATION_DESCRIPTION,
  MAX_EDUCATIONS,
  MAX_LOCATION,
  MAX_SCHOOL,
  type CvState,
} from '@/entities/cv';
import { Button, Icon, IconButton } from '@/shared/ui/atoms';
import { LabeledInput, LabeledTextarea } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import type { CvEditorActions } from '../model';

export interface EducationSectionProps {
  cv: CvState;
  actions: CvEditorActions;
}

/** Domain organism: daftar pendidikan dinamis (maks. 6) + status masih menempuh. */
export function EducationSection({ cv, actions }: EducationSectionProps) {
  const atLimit = cv.educations.length >= MAX_EDUCATIONS;

  return (
    <section className="form-card" aria-labelledby="card-education-title">
      <h3 className="form-card__title" id="card-education-title">
        <span className="step-num" aria-hidden="true">
          4
        </span>
        Pendidikan
      </h3>
      <div className="cv-entries" id="cv-educations">
        {cv.educations.map((item, index) => {
          const n = index + 1;
          return (
            <div className="cv-entry" data-entry-id={item.id} key={item.id}>
              <div className="cv-entry__head">
                <span className="cv-entry__num">Pendidikan {String(n).padStart(2, '0')}</span>
                <IconButton
                  label={`Hapus pendidikan ${n}`}
                  className="item-row__remove"
                  onClick={() => actions.removeEducation(item.id)}
                >
                  <Icon name="trash" />
                </IconButton>
              </div>
              <FieldGroup className="cv-entry__grid">
                <LabeledInput
                  id={`edu-degree-${item.id}`}
                  label="Jenjang & jurusan/gelar"
                  type="text"
                  maxLength={MAX_DEGREE}
                  placeholder="Contoh: S1 Teknik Informatika"
                  value={item.degree}
                  onChange={(event) =>
                    actions.setEducationField(item.id, 'degree', event.target.value)
                  }
                />
                <LabeledInput
                  id={`edu-school-${item.id}`}
                  label="Institusi / sekolah"
                  type="text"
                  maxLength={MAX_SCHOOL}
                  placeholder="Contoh: Universitas Pendidikan Indonesia"
                  value={item.school}
                  onChange={(event) =>
                    actions.setEducationField(item.id, 'school', event.target.value)
                  }
                />
                <LabeledInput
                  id={`edu-location-${item.id}`}
                  label="Lokasi"
                  optional
                  type="text"
                  maxLength={MAX_LOCATION}
                  placeholder="Contoh: Bandung"
                  value={item.location}
                  onChange={(event) =>
                    actions.setEducationField(item.id, 'location', event.target.value)
                  }
                />
                <LabeledInput
                  id={`edu-grade-${item.id}`}
                  label="IPK / Nilai"
                  optional
                  type="text"
                  maxLength={MAX_EDUCATION_GRADE}
                  placeholder="IPK 3,74/4,00 atau Nilai A"
                  value={item.grade}
                  onChange={(event) =>
                    actions.setEducationField(item.id, 'grade', event.target.value)
                  }
                />
                <LabeledInput
                  id={`edu-start-${item.id}`}
                  label="Mulai"
                  type="month"
                  value={item.startMonth}
                  onChange={(event) =>
                    actions.setEducationField(item.id, 'startMonth', event.target.value)
                  }
                />
                <LabeledInput
                  id={`edu-end-${item.id}`}
                  label="Selesai"
                  optional
                  type="month"
                  value={item.endMonth}
                  disabled={item.current}
                  onChange={(event) =>
                    actions.setEducationField(item.id, 'endMonth', event.target.value)
                  }
                />
              </FieldGroup>
              <label className="cv-check">
                <input
                  id={`edu-current-${item.id}`}
                  type="checkbox"
                  checked={item.current}
                  onChange={(event) =>
                    actions.setEducationField(item.id, 'current', event.target.checked)
                  }
                />
                <span>Masih menempuh pendidikan ini</span>
              </label>
              <LabeledTextarea
                id={`edu-description-${item.id}`}
                label="Keterangan"
                optional
                rows={2}
                maxLength={MAX_EDUCATION_DESCRIPTION}
                placeholder="Fokus studi, skripsi, organisasi, atau prestasi."
                fieldClassName="field--full cv-entry__highlights"
                value={item.description}
                onChange={(event) =>
                  actions.setEducationField(item.id, 'description', event.target.value)
                }
              />
            </div>
          );
        })}
      </div>
      <div className="items-actions">
        <Button variant="dashed" onClick={actions.addEducation} disabled={atLimit}>
          <Icon name="plus" />
          Tambah pendidikan
        </Button>
        <span className="items-count" aria-live="polite">
          {atLimit
            ? `Maksimal ${MAX_EDUCATIONS} pendidikan tercapai.`
            : `${cv.educations.length} pendidikan`}
        </span>
      </div>
    </section>
  );
}
