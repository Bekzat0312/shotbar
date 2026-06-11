// ===== CLOUDINARY PICKER =====
const CL_BASE = 'https://res.cloudinary.com/dggq4pjq2/image/upload/';
const CL_THUMB = 'https://res.cloudinary.com/dggq4pjq2/image/upload/f_auto,q_auto,w_120,h_120,c_fill/';
const CL_FILES = ["0-copy_sotgmx.webp", "10-bbq-10_tiecze.webp", "10-bbq-11_fmahas.webp", "10-bbq-1_cttw7d.webp", "10-bbq-2_n4qy9d.webp", "10-bbq-3_pfpbt9.webp", "10-bbq-4_a0vouz.webp", "10-bbq-5_tzreem.webp", "10-bbq-6_tyxwjm.webp", "10-bbq-7_d1hbjh.webp", "10-bbq-8_e9t3ys.webp", "10-bbq-9_c0imou.webp", "11-pasta-noodles-1_ohrmw6.webp", "11-pasta-noodles-2_nioxyj.webp", "11-pasta-noodles-3_k1zsdn.webp", "11-pasta-noodles-4_kuqoyb.webp", "11-pasta-noodles-5_kj7m8x.webp", "11-pasta-noodles-6_yczjfu.webp", "11-pasta-noodles-7_ztdvib.webp", "12-pizza-10_cq6nm9.webp", "12-pizza-11_h8tfrk.webp", "12-pizza-1_hxmio6.webp", "12-pizza-2_ikwlfr.webp", "12-pizza-3_fvqsqh.webp", "12-pizza-4_agvkap.webp", "12-pizza-5_u0lypa.webp", "12-pizza-6_kmldrz.webp", "12-pizza-7_qbs9vm.webp", "12-pizza-8_wtb3s1.webp", "12-pizza-9_j3l0bc.webp", "13-sweets-1_o4zood.webp", "13-sweets-2_nfmucw.webp", "13-sweets-3_z1oqsg.webp", "13-sweets-4_hciyaa.webp", "13-sweets-5_dvnetk.webp", "13-sweets-6_hhgaie.webp", "2-table-set-1_qpkzi3.webp", "2-table-set-3_kpwsk3.webp", "2-table-set-4-2_ttxqud.webp", "2-table-set-4_dqjvwl.webp", "2-table-set-5_ndwqev.webp", "2-table-set-6_qcj9yp.webp", "2-table-set-7_vompvz.webp", "2-table-set-8_id7iez.webp", "2-table-set-9_pptorf.webp", "3-starters-10_htln7f.webp", "3-starters-1_omblnh.webp", "3-starters-2_mb0qvj.webp", "3-starters-3_jibjaj.webp", "3-starters-4_hp1lu3.webp", "3-starters-5_ctem11.webp", "3-starters-6_uhfh56.webp", "3-starters-7_nciazh.webp", "3-starters-8_fvydxu.webp", "3-starters-9_ah7agm.webp", "4-cheese_rfv92v.webp", "4-minced-meat_mlk2h9.webp", "4-salads-10_txthll.webp", "4-salads-11_z983k8.webp", "4-salads-12_q6uaxk.webp", "4-salads-1_izrzad.webp", "4-salads-2_jfrpry.webp", "4-salads-3_gpcdsv.webp", "4-salads-4_wfgucq.webp", "4-salads-5_vz6aid.webp", "4-salads-6_cxshdl.webp", "4-salads-7_m4rmip.webp", "4-salads-8_siphh5.webp", "4-salads-9_mlk7hb.webp", "5-finger-food-10_gwad3m.webp", "5-finger-food-11_zygljm.webp", "5-finger-food-12_v5myhj.webp", "5-finger-food-13_rludq9.webp", "5-finger-food-14_nxm9f6.webp", "5-finger-food-15_s3zida.webp", "5-finger-food-16_ddrdwk.webp", "5-finger-food-17_ysm77o.webp", "5-finger-food-18_seojtr.webp", "5-finger-food-19_cl3lo4.webp", "5-finger-food-1_ietynk.webp", "5-finger-food-2_owtgkp.webp", "5-finger-food-3_ovcbx1.webp", "5-finger-food-4_z2pwlo.webp", "5-finger-food-5_wbpz0r.webp", "5-finger-food-6_fi07lo.webp", "5-finger-food-7_oo5wwi.webp", "5-finger-food-8_bierdp.webp", "5-finger-food-9_moxytz.webp", "6-soups-skillet-10_pusixz.webp", "6-soups-skillet-1_wve3fq.webp", "6-soups-skillet-2_f3eefa.webp", "6-soups-skillet-3_gtywui.webp", "6-soups-skillet-4_clrddc.webp", "6-soups-skillet-5_t07nib.webp", "6-soups-skillet-6_e5pp13.webp", "6-soups-skillet-7_y4ot3r.webp", "6-soups-skillet-8_pqhtaa.webp", "6-soups-skillet-9_t5ucgp.webp", "7-canadian-potato-sauces-1_rr7hms.webp", "7-canadian-potato-sauces-2_wyxdxu.webp", "7-canadian-potato-sauces-3_zszglq.webp", "7-canadian-potato-sauces-4_hvhgvk.webp", "7-canadian-potato-sauces-5_mrpbsv.webp", "7-canadian-potato-sauces-6_xhzpfo.webp", "7-canadian-potato-sauces-7_usphie.webp", "8-the-grill-1_oar8da.webp", "8-the-grill-2_xl1uft.webp", "8-the-grill-3_nagpzf.webp", "8-the-grill-4_kvt4mp.webp", "8-the-grill-5_v1axh5.webp", "8-the-grill-6_aeorca.webp", "8-the-grill-7_zgpm34.webp", "8-the-grill-8_kcsvwb.webp", "9-fish-and-co-10_zurawd.webp", "9-fish-and-co-1_juhlxq.webp", "9-fish-and-co-2_igospi.webp", "9-fish-and-co-3_ryzvrx.webp", "9-fish-and-co-4_mfwnpu.webp", "9-fish-and-co-5_kq0mn9.webp", "9-fish-and-co-6_x6czjy.webp", "9-fish-and-co-7_nltfsc.webp", "9-fish-and-co-8_s5cyi6.webp", "9-fish-and-co-9_brkg8j.webp", "alfredo_o9yoev.webp", "almonds_g3cx3j.webp", "asian-shrimp-mango-chili_sjrriu.webp", "balinese-chicken-mango_wnvm7v.webp", "bavarian-with-tongue_lfhb2u.webp", "bbq-chicken-roll_s5mye5.webp", "bbq-set_oypzje.webp", "beer-trio_rdldrk.webp", "belgian_vcoa6h.webp", "bon-fillet-blue-cheese_e4zflm.webp", "bowl-chicken-teriyaki_lvylca.webp", "bowl-tutti-frutti-1_g3tz5r.webp", "bowl-tutti-frutti_ipfdrn.webp", "bowl-with-salmon_brd6zf.webp", "bowl-with-shrimp_yvweu3.webp", "bowl-with-tuna_jj21ga.webp", "bravas-potatoes_lmjocd.webp", "bread-basket_zfw34j.webp", "broccoli-wasabi-nuts_qpllfv.webp", "burger-copy_pw76lm.webp", "burger_c3nhe1.webp", "caesario-crispy-chicken_cwljvz.webp", "caesario-crispy-shrimp_l9v8pl.webp", "carbonara_rikfoh.webp", "chebureki_wf3fqi.webp", "chechil_gkfuur.webp", "cheese-donuts-2_jrn9wy.webp", "cheese-donuts_zdpq8s.webp", "cheese-nuggets_j0j0wa.webp", "chef-salad_q2uknm.webp", "cheguli_f6qv46.webp", "chicken-alfredo_lqd0yb.webp", "chicken-bbq_qfeb66.webp", "chicken-fillet-nut-pan_nnxmaz.webp", "chicken_t2cdt4.webp", "chocolate_jzcjmm.webp", "cowboy_s8tbhi.webp", "detox_peobx5.webp", "extra_oiohws.webp", "finger-fish-with-potato_dcj9nk.webp", "for-three-2_aodswr.webp", "for-three_avsjd0.webp", "formaggi_ri3jft.webp", "fried-chechil_lexype.webp", "fried-shrimp_kngrzg.webp", "fries_udcyai.webp", "fruit-plate_igyniy.webp", "gambero_agkkl3.webp", "garden_j47xbb.webp", "garlic-bread_pzxy9j.webp", "garlic-mushrooms-cheese_xyz0n8.webp", "garlic-salami-cheese_ncqweq.webp", "garlic-toast_gyvwje.webp", "golden-mckennys_xi285g.webp", "gourmet_tpypsn.webp", "grilled-tongue_scuyj4.webp", "hashbrown-mushroom_uhih6i.webp", "homemade-herring_gsymru.webp", "horse-stroganina_i1eib1.webp", "horse-sweet-sour_n4ofrw.webp", "ice-cream-copy_o7x6uf.webp", "ice-cream_xz2vo8.webp", "imgl0125_b0apil.webp", "imgl0126_vxt4ba.webp", "imgl0152_rkmrno.webp", "imgl01977_civa9c.webp", "imgl0197_rqazqg.webp", "imgl0214_xyyo9f.webp", "imgl0216_bpr05o.webp", "imgl0223_hx2lw4.webp", "imgl0235_rapoom.webp", "imgl0290_dnbiic.webp", "imgl0363_utomry.webp", "imgl0384_v1tvjd.webp", "imgl0451_s4yqcz.webp", "imgl0458_g2jago.webp", "imgl0477_avgfqc.webp", "imgl8842_hl0bog.webp", "imgl8850_hhevuy.webp", "imgl9135-2_lml1qo.webp", "imgl9138-2_qutxpu.webp", "imgl9141-2_ccxndf.webp", "imgl9150-2_rfvaxa.webp", "imgl9153-2_rofg9c.webp", "imgl9183-2_bxcboo.webp", "imgl9185-2_c3rpzk.webp", "imgl9211-2_bonzpo.webp", "imgl9228_cjvyjc.webp", "imgl9701_grz9gc.webp", "imgl9935_e3b1nj.webp", "irimshik-with-mango_bnkelg.webp", "kaz-meat_u86rpk.webp", "kazy-grill_jkqkiq.webp", "kozhe_efizvm.webp", "krasnitsa_qnusf6.webp", "kuksi_kzs5g3.webp", "kurt_sc41z5.webp", "large-bbq-set_szr3he.webp", "local-fish-and-chips_e8snte.webp", "lyaru_oqqwsb.webp", "main-sample.png", "many-fried_lderyu.webp", "meat-chips_p0tdaz.webp", "meat-prisoners_ss2fwe.webp", "meat_uykbun.webp", "mussels-blue-cheese_vloz6u.webp", "mussels-in-tomato_ngdkno.webp", "mussels-tom-yam_bilcei.webp", "my-fish_f9036f.webp", "napoleon_zapgkx.webp", "nicoise-with-tuna-2_qbxgdl.webp", "nicoise-with-tuna_pmp2ie.webp", "okroshka_shsn0o.webp", "onion-rings_wohxfo.webp", "pasta-with-salmon_rlumtr.webp", "pasta-with-tuna_zqhcxb.webp", "peanuts_o2wk8n.webp", "pepper-steak_dmgj9j.webp", "pepperoni-mix_yhqpkp.webp", "philadelphia_jvwzv4.webp", "pickles-and-marinades_oaey0s.webp", "pistachio_yyp3xg.webp", "plombir_fnni4s.webp", "portobello_rqscp9.webp", "potato-wedges_rg0apz.webp", "pumpkin-cream-soup_wavuhq.webp", "ramen-with-horse-meat_e1mfcl.webp", "ramen-with-turkey_s7xnzi.webp", "ramen_dk7zcr.webp", "recamore_pqxcct.webp", "red-hot-chili_vr6bmy.webp", "ribeye_ya7oo7.webp", "ribs-kz_mksi9q.webp", "salad-grilliatta_gtz4nd.webp", "salad-magre_gktckw.webp", "salad-red-and-blue_uxve53.webp", "salami-mushrooms_jwr1q0.webp", "salmon-steak_knuxkt.webp", "salmon-with-dried-tomatoes_kjg6xz.webp", "salted-caramel_p8dbwx.webp", "sausage_ifu3xy.webp", "section-00_rkwoqt.webp", "section-0_af9gtr.webp", "section-1_unbnqz.webp", "section-2_kyykak.webp", "section-3_mmivss.webp", "section-4_ksl3j8.webp", "section-5_ejyxzj.webp", "section-6_zbg7q3.webp", "section-7_ut13al.webp", "section-8_yshgeo.webp", "sedan-eggplant_kgdsnn.webp", "shrimp-on-chile_ll8i7a.webp", "shrimp-smak-2_gnod6z.webp", "shrimp-smak-3_axpwfp.webp", "shrimp-smak-honey_un3aqm.webp", "shrimp-smak_x2sszm.webp", "smelt-sfs_a9unjx.webp", "spice-birds_e6ivfp.webp", "stroganoff_uknibu.webp", "tataki-with-tuna_drki1s.webp", "tom-yam_kyqmjk.webp", "tomatoes-provencal_u34mav.webp", "tongue_emrgd8.webp", "ugolok_mpyrbd.webp", "vegetable-rolls_eohrzm.webp", "wings-1_n48lne.webp", "wings-2_xeaxjk.webp", "wings-3_ctnpib.webp", "wings-4_pl7u6b.webp", "with-baked-pumpkin_gxsujp.webp", "with-horse-meat_o8zrqt.webp"];

let _clPickerResolve = null;

function openClPicker() {
  const overlay = document.getElementById('cl-picker-overlay');
  if (!overlay) { buildClPickerDOM(); }
  document.getElementById('cl-picker-overlay').classList.add('open');
  document.getElementById('cl-picker-search').value = '';
  renderClGrid('');
  // highlight current
  const cur = (document.getElementById('f-img')||{}).value || '';
  document.querySelectorAll('.cl-thumb').forEach(t => {
    t.classList.toggle('cl-sel', cur && cur.includes(t.dataset.id));
  });
}

function buildClPickerDOM() {
  const el = document.createElement('div');
  el.id = 'cl-picker-overlay';
  el.innerHTML = `
    <div id="cl-picker-box">
      <div id="cl-picker-head">
        <h3>☁️ Cloudinary — папка chechil</h3>
        <input id="cl-picker-search" placeholder="Поиск…" oninput="renderClGrid(this.value)">
        <button id="cl-picker-close" onclick="closeClPicker()">✕</button>
      </div>
      <div id="cl-picker-grid"></div>
      <div id="cl-picker-foot">
        <span id="cl-picker-sel-info"></span>
        <button class="btn" onclick="closeClPicker()">Отмена</button>
        <button class="btn btn-y" onclick="confirmClPicker()">Выбрать</button>
      </div>
    </div>`;
  el.addEventListener('click', e => { if (e.target === el) closeClPicker(); });
  document.body.appendChild(el);
}

function renderClGrid(q) {
  const grid = document.getElementById('cl-picker-grid');
  if (!grid) return;
  const search = (q || '').toLowerCase();
  const filtered = search ? CL_FILES.filter(f => f.toLowerCase().includes(search)) : CL_FILES;
  const cur = (document.getElementById('f-img')||{}).value || '';
  grid.innerHTML = filtered.map(f => {
    const id = f.replace(/\.[^.]+$/, '');
    const sel = cur && cur.includes(id) ? ' cl-sel' : '';
    const BASE = 'https://res.cloudinary.com/dggq4pjq2/image/upload/';
    const THUMB = 'https://res.cloudinary.com/dggq4pjq2/image/upload/f_auto,q_auto,w_120,h_120,c_fill/';
    const label = id.replace(/_[a-z0-9]+$/, '');
    return '<div class="cl-thumb' + sel + '" data-id="' + id + '" data-url="' + BASE + f + '" onclick="selectClThumb(this)" ondblclick="selectClThumb(this);confirmClPicker()">'
      + '<img loading="lazy" src="' + THUMB + f + '" alt="' + label + '">'
      + '<div class="cl-thumb-name">' + label + '</div>'
      + '</div>';
  }).join('');
  const info = document.getElementById('cl-picker-sel-info');
  if (info) info.textContent = filtered.length + ' фото';
}

function selectClThumb(el) {
  document.querySelectorAll('.cl-thumb').forEach(t => t.classList.remove('cl-sel'));
  el.classList.add('cl-sel');
  const info = document.getElementById('cl-picker-sel-info');
  if (info) info.textContent = '✓ ' + el.dataset.id.replace(/_[a-z0-9]+$/, '');
}

let _clPickerCb = null;

function openCloudinaryPicker(cb) {
  _clPickerCb = cb || null;
  openClPicker();
}

function confirmClPicker() {
  const sel = document.querySelector('.cl-thumb.cl-sel');
  if (!sel) { alert('Выберите фото'); return; }
  const url = sel.dataset.url;
  if (_clPickerCb) {
    _clPickerCb(url);
    _clPickerCb = null;
  } else {
    const inp = document.getElementById('f-img');
    if (inp) { inp.value = url; prvImg(url); }
  }
  closeClPicker();
  notify('☁️ Фото выбрано');
}

function closeClPicker() {
  const overlay = document.getElementById('cl-picker-overlay');
  if (overlay) overlay.classList.remove('open');
}

