import React, { useState } from 'react';
import { Building2, CheckCircle2, Link2, Shield, Users } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { OtpVerificationModal } from '../../components/shared/OtpVerificationModal';

export const UliProfilePage: React.FC = () => {
  const { state, linkExistingCrispAccount } = useEcosystem();
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [crispEmail, setCrispEmail] = useState(state.company.verifiedEmail);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">
          Business Profile, Users &amp; Role-Based Access
        </h1>
        <p className="text-xs text-[#5A6675]">
          Owned centrally by ULI (<span className="font-mono">Company ID: {state.company.id}</span>) and shared cleanly with every enabled product.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
            <Building2 className="h-4 w-4 text-[#1D4077]" />
            <span>Verified Business Entity</span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3">
              <div className="text-[#5A6675]">Legal Entity Name</div>
              <div className="mt-0.5 font-bold text-[#12294D]">{state.company.name}</div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3">
              <div className="text-[#5A6675]">Supply-Chain Role</div>
              <div className="mt-0.5 font-bold capitalize text-[#12294D]">
                {state.company.role.replace('_', ' ')}
              </div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3">
              <div className="text-[#5A6675]">GSTIN</div>
              <div className="mt-0.5 font-mono font-bold text-[#12294D]">{state.company.gstin}</div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3">
              <div className="text-[#5A6675]">PAN</div>
              <div className="mt-0.5 font-mono font-bold text-[#12294D]">{state.company.pan}</div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3">
              <div className="text-[#5A6675]">Verified Email</div>
              <div className="mt-0.5 font-semibold text-[#12294D]">
                {state.company.verifiedEmail}
              </div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3">
              <div className="text-[#5A6675]">Verified Mobile</div>
              <div className="mt-0.5 font-mono font-semibold text-[#12294D]">
                {state.company.verifiedPhone}
              </div>
            </div>
          </div>
        </div>

        {/* Existing CRISP Account Link Card */}
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#12294D]">CRISP Account Bridge</span>
              <StatusBadge
                label={state.company.crispAccountLinked ? 'Linked' : 'Unlinked'}
                tone={state.company.crispAccountLinked ? 'emerald' : 'amber'}
              />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#5A6675]">
              Connects legacy standalone CheckCRISP.com accounts to ULI via verified email + OTP without duplicating report history (Slide 12).
            </p>
            {state.company.crispAccountLinked && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E6F4F1] p-3 text-xs text-[#0B7A69]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Linked to <strong>{state.company.crispLinkedEmail || state.company.verifiedEmail}</strong>
                </span>
              </div>
            )}
          </div>

            <div className="mt-3">
              <label className="block text-[11px] font-semibold text-[#5A6675]">
                CheckCRISP.com Email to Link
              </label>
              <input
                type="email"
                value={crispEmail}
                onChange={(e) => setCrispEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-1.5 text-xs focus:border-[#2B62C9] focus:outline-none"
              />
            </div>

            <button
              onClick={() => setLinkModalOpen(true)}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#2B62C9] bg-[#EAF0FC] px-4 py-2.5 text-xs font-bold text-[#2B62C9] hover:bg-[#dce6fa]"
            >
            <Link2 className="h-3.5 w-3.5" />
            {state.company.crispAccountLinked
              ? 'Re-verify / Link Another CRISP Email'
              : 'Link Existing CRISP Account'}
          </button>
        </div>
      </div>

      {/* Team Members & RBAC */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
          <Users className="h-4 w-4 text-[#1D4077]" />
          <span>Company Users &amp; Product Roles</span>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-4 py-2.5">User</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Product Permissions</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {state.teamMembers.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#12294D]">{m.name}</div>
                    <div className="text-[11px] text-[#5A6675]">{m.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1D4077]">
                      <Shield className="h-3.5 w-3.5" />
                      {m.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {m.allowedProducts.map((p) => (
                        <StatusBadge
                          key={p}
                          label={
                            p === 'ocen_logic'
                              ? 'OCEN Logic'
                              : p === 'crisp'
                              ? 'CRISP'
                              : 'GiroSafe'
                          }
                          tone={
                            p === 'ocen_logic' ? 'emerald' : p === 'crisp' ? 'cobalt' : 'amber'
                          }
                          dot={false}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={m.status} tone="emerald" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <OtpVerificationModal
        open={linkModalOpen}
        title="Link CheckCRISP.com Account"
        subtitle="Verify email ownership via OTP"
        targetLabel={crispEmail}
        accentColor="#2B62C9"
        onClose={() => setLinkModalOpen(false)}
        onVerify={() => {
          setLinkModalOpen(false);
          linkExistingCrispAccount(crispEmail);
        }}
      />
    </div>
  );
};
