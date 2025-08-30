type Post = {
  id?: number;
  userId?: number;
  title: string;
  body: string;
};

const postsUl = document.getElementById('posts') as HTMLUListElement;
const countEl = document.getElementById('count') as HTMLElement;
const statusEl = document.querySelector('#status') as HTMLElement;
const btnLoad = document.getElementById('btn-load') as HTMLButtonElement;
const form = document.getElementById('create-form') as HTMLFormElement;
const inputTitle = document.getElementById('title') as HTMLInputElement;
const inputBody = document.getElementById('body') as HTMLTextAreaElement;
const createStatusEl = document.querySelector('#create-status') as HTMLElement;

const fetchData = async <T>(url: string): Promise<T> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`http ${res.status}`);
  return res.json();
};

const postData = async <T>(url: string, data: Post): Promise<T> => {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`http ${res.status}`);
  return res.json();
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = inputTitle.value.trim();
  const body = inputBody.value.trim();
  if (!title || !body) return;
  const newItem: Post = { title, body };
  postsState = [newItem, ...postsState];
  renderPosts(postsState);
  createStatusEl.textContent = 'Submitting...';
  try {
    const created = await postData<Post>(
      'https://jsonplaceholder.typicode.com/posts',
      newItem
    );
    console.log('created', created);
    postsState = postsState.map((p) => (p === newItem ? created : p));
    renderPosts(postsState);
    createStatusEl.textContent = 'Submit successful';
    createStatusEl.className = 'status ok';
    form.reset();
  } catch (error) {
    postsState = postsState.filter((p) => p !== newItem);
    createStatusEl.textContent = `Submit filed`;
    createStatusEl.className = 'status error';
  }
});

const renderPosts = (posts: Post[]) => {
  console.log('posts', posts);
  postsUl.innerHTML = posts
    .map(
      (p) => `
        <li>
          <b>${p.title}</b> (#${p.id ?? 'new'})<br/>
          ${p.body}
        </li>`
    )
    .join('');
  countEl.textContent = String(posts.length);
};

let postsState: Post[] = [];
btnLoad?.addEventListener('click', async () => {
  statusEl.textContent = 'Loading...';
  statusEl.className = 'status';
  try {
    const all = await fetchData<Post[]>(
      'https://jsonplaceholder.typicode.com/posts'
    );
    postsState = all.slice(0, 5);
    renderPosts(postsState);
    statusEl.textContent = 'Load successful';
    statusEl.className = 'status ok';
  } catch (error: any) {
    statusEl.textContent = `error: ${error.message}`;
    statusEl.className = 'status error';
  }
});
