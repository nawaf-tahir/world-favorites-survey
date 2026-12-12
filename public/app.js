// Front end built with Vue 3. It calls the REST API (/api/...) and Vue updates the page.

const { createApp } = Vue;

const OTHER = '__other__';
const emptyForm = () => ({ fullName: '', continent: '', food: '', foodOther: '', sport: '', sportOther: '' });

// Small helper for calling the back-end API
async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.error || (body.errors || []).join(' ') || 'Request failed.');
    err.errors = body.errors;
    throw err;
  }
  return body;
}

createApp({
  data() {
    return {
      OTHER,
      options: { continents: [], foods: [], sports: [] },
      responses: [],
      stats: { total: 0, byContinent: [], byFood: [], bySport: [] },
      form: emptyForm(),
      editingId: null,
      formErrors: [],
      search: '',
      continentFilter: '',
      deleting: null,
      loading: true,
      loadError: '',
      saving: false,
      notice: null,
    };
  },

  computed: {
    filteredResponses() {
      const q = this.search.trim().toLowerCase();
      return this.responses.filter((r) => {
        const matchesSearch = !q || [r.fullName, r.continent, r.food, r.sport].some((v) => v.toLowerCase().includes(q));
        return matchesSearch && (!this.continentFilter || r.continent === this.continentFilter);
      });
    },
    statGroups() {
      return [
        { title: 'Continents', items: this.stats.byContinent },
        { title: 'Foods', items: this.stats.byFood },
        { title: 'Sports', items: this.stats.bySport },
      ];
    },
  },

  methods: {
    percent(count) {
      return this.stats.total ? Math.round((count / this.stats.total) * 100) : 0;
    },

    notify(message, type = 'success') {
      this.notice = { message, type };
      clearTimeout(this.noticeTimer);
      this.noticeTimer = setTimeout(() => (this.notice = null), 3000);
    },

    async loadAll() {
      this.loadError = '';
      try {
        const [options, responses, stats] = await Promise.all([api('/options'), api('/responses'), api('/stats')]);
        Object.assign(this, { options, responses, stats });
      } catch (err) {
        this.loadError = 'Could not load data. The database may be waking up, please try again in a moment.';
      } finally {
        this.loading = false;
      }
    },

    payload() {
      const f = this.form;
      return {
        fullName: f.fullName.trim(),
        continent: f.continent,
        food: f.food === OTHER ? f.foodOther.trim() : f.food,
        sport: f.sport === OTHER ? f.sportOther.trim() : f.sport,
      };
    },

    validate(data) {
      const errors = [];
      if (!data.fullName) errors.push('Name is required.');
      if (!data.continent) errors.push('Please choose your continent.');
      if (!data.food) errors.push('Please choose or type your favorite food.');
      if (!data.sport) errors.push('Please choose or type your favorite sport.');
      return errors;
    },

    async save() {
      const data = this.payload();
      this.formErrors = this.validate(data);
      if (this.formErrors.length) return;

      this.saving = true;
      try {
        if (this.editingId) {
          await api(`/responses/${this.editingId}`, { method: 'PUT', body: JSON.stringify(data) });
          this.notify('Response updated.');
        } else {
          await api('/responses', { method: 'POST', body: JSON.stringify(data) });
          this.notify('Thanks! Your response was saved.');
        }
        this.resetForm();
        await this.loadAll();
      } catch (err) {
        this.formErrors = err.errors || [err.message];
      } finally {
        this.saving = false;
      }
    },

    startEdit(r) {
      this.editingId = r.id;
      this.form = { ...emptyForm(), fullName: r.fullName, continent: r.continent, food: r.food, sport: r.sport };
      this.formErrors = [];
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.$nextTick(() => this.$refs.nameInput.focus());
    },

    resetForm() {
      this.editingId = null;
      this.form = emptyForm();
      this.formErrors = [];
    },

    askDelete(r) {
      this.deleting = r;
      bootstrap.Modal.getOrCreateInstance('#deleteModal').show();
    },

    async confirmDelete() {
      const r = this.deleting;
      bootstrap.Modal.getOrCreateInstance('#deleteModal').hide();
      try {
        await api(`/responses/${r.id}`, { method: 'DELETE' });
        if (this.editingId === r.id) this.resetForm();
        this.notify('Response deleted.', 'secondary');
        await this.loadAll();
      } catch (err) {
        this.notify(err.message, 'danger');
      }
    },
  },

  mounted() {
    this.loadAll();
  },
}).mount('#app');
